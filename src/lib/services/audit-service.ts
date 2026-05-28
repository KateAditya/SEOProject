/**
 * SEO Audit Pipeline Service
 * Orchestrates the complete audit workflow across all engines
 */

import { v4 as uuidv4 } from "crypto";
import type { CrawlData, SEOAudit, AuditProgress } from "@/lib/types/seo";
import { TechnicalSEOEngine } from "@/lib/engines/technical-seo-engine";
import { SemanticSEOEngine } from "@/lib/engines/semantic-seo-engine";
import { CROUXEngine } from "@/lib/engines/cro-ux-engine";
import { ScoringEngine } from "@/lib/engines/scoring-engine";
import { RecommendationEngine } from "@/lib/engines/recommendation-engine";

export interface AuditProgressListener {
  onProgress: (progress: AuditProgress) => void;
  onError: (error: Error) => void;
  onComplete: (audit: SEOAudit) => void;
}

export class AuditService {
  private technicalEngine = new TechnicalSEOEngine();
  private semanticEngine = new SemanticSEOEngine();
  private crouxEngine = new CROUXEngine();
  private scoringEngine = new ScoringEngine();
  private recommendationEngine = new RecommendationEngine();

  /**
   * Run complete SEO audit pipeline
   */
  async runAudit(
    crawlData: CrawlData,
    listener?: AuditProgressListener,
  ): Promise<SEOAudit> {
    const auditId = uuidv4();
    const startTime = new Date();

    try {
      // Stage 1: Technical SEO Analysis
      this.emitProgress(listener, {
        auditId,
        stage: "technical",
        progress: 25,
        currentTask: "Analyzing technical SEO factors...",
        startedAt: startTime,
      });

      const technicalAudit = await this.technicalEngine.analyze(crawlData);

      // Stage 2: Semantic SEO Analysis
      this.emitProgress(listener, {
        auditId,
        stage: "semantic",
        progress: 50,
        currentTask: "Analyzing semantic content and entities...",
        startedAt: startTime,
      });

      const semanticAudit = await this.semanticEngine.analyze(crawlData);

      // Stage 3: CRO & UX Analysis
      this.emitProgress(listener, {
        auditId,
        stage: "cro",
        progress: 65,
        currentTask: "Analyzing conversion and UX signals...",
        startedAt: startTime,
      });

      const croAudit = await this.crouxEngine.analyze(crawlData);

      // Stage 4: Scoring
      this.emitProgress(listener, {
        auditId,
        stage: "scoring",
        progress: 80,
        currentTask: "Calculating composite scores...",
        startedAt: startTime,
      });

      const scores = this.scoringEngine.calculateScores(
        technicalAudit,
        semanticAudit,
        croAudit,
      );

      // Stage 5: Recommendations
      this.emitProgress(listener, {
        auditId,
        stage: "recommendations",
        progress: 90,
        currentTask: "Generating AI recommendations...",
        startedAt: startTime,
      });

      const recommendations = this.recommendationEngine.generateRecommendations(
        technicalAudit,
        semanticAudit,
        croAudit,
        scores,
      );

      // Generate insights
      const insights = this.generateInsights(
        technicalAudit,
        semanticAudit,
        croAudit,
        scores,
      );

      // Stage 6: Complete
      const audit: SEOAudit = {
        id: auditId,
        url: crawlData.url,
        timestamp: startTime,
        completedAt: new Date(),
        status: "completed",
        technicalAudit,
        semanticAudit,
        croAudit,
        scores,
        recommendations,
        insights,
      };

      this.emitProgress(listener, {
        auditId,
        stage: "complete",
        progress: 100,
        currentTask: "Audit complete",
        startedAt: startTime,
        estimatedCompletion: new Date(),
      });

      listener?.onComplete(audit);
      return audit;
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      listener?.onError(err);
      throw err;
    }
  }

  /**
   * Generate audit insights
   */
  private generateInsights(technicalAudit: any, semanticAudit: any, croAudit: any, scores: any) {
    const insights = [];

    // Strength: High technical score
    if (scores.technical >= 8) {
      insights.push({
        id: uuidv4(),
        type: "strength",
        title: "Strong Technical Foundation",
        description: "Your site has excellent technical SEO implementation",
        dataPoints: ["Proper meta tags", "Mobile optimized", "Good crawlability"],
        priority: 8,
      });
    }

    // Weakness: Poor semantic coverage
    if (scores.semantic < 5) {
      insights.push({
        id: uuidv4(),
        type: "weakness",
        title: "Limited Semantic Coverage",
        description: "Content lacks sufficient entity extraction and topic clustering",
        dataPoints: [
          `Only ${semanticAudit.entities.length} entities detected`,
          `${semanticAudit.topicClusters.length} topic clusters`,
        ],
        priority: 8,
      });
    }

    // Opportunity: CRO improvements
    if (scores.cro < 6) {
      insights.push({
        id: uuidv4(),
        type: "opportunity",
        title: "CRO Optimization Potential",
        description: "Significant conversion rate optimization opportunities",
        dataPoints: [
          `Visual hierarchy score: ${croAudit.visualHierarchy}`,
          `UX issues detected: ${croAudit.uxIssues.length}`,
        ],
        priority: 7,
      });
    }

    // Trend: Trust signals
    if (scores.trust > 7) {
      insights.push({
        id: uuidv4(),
        type: "trend",
        title: "Strong Trust Indicators",
        description: "EEAT signals are well-developed",
        dataPoints: [
          `Authority score: ${semanticAudit.eeatSignals.authority.score}`,
          `Trustworthiness: ${semanticAudit.eeatSignals.trustworthiness.score}`,
        ],
        priority: 6,
      });
    }

    // Anomaly: Performance issues
    if (technicalAudit.pageSpeed.lcp > 3000) {
      insights.push({
        id: uuidv4(),
        type: "anomaly",
        title: "Abnormal Performance Metrics",
        description: "LCP exceeds recommended thresholds",
        dataPoints: [`LCP: ${technicalAudit.pageSpeed.lcp}ms (Target: <2.5s)`],
        priority: 9,
      });
    }

    return insights;
  }

  /**
   * Emit progress updates
   */
  private emitProgress(listener: AuditProgressListener | undefined, progress: AuditProgress) {
    listener?.onProgress(progress);
  }

  /**
   * Calculate audit health score
   */
  calculateHealthScore(audit: SEOAudit): number {
    const { scores } = audit;
    const components = [
      scores.technical,
      scores.semantic,
      scores.cro,
      scores.content,
      scores.trust,
      scores.performance,
    ];

    return Math.round(components.reduce((a, b) => a + b) / components.length);
  }

  /**
   * Get recommendations by priority
   */
  getRecommendationsByPriority(audit: SEOAudit) {
    const priorityMap = { critical: 4, high: 3, medium: 2, low: 1 };

    const allRecs = audit.recommendations.flatMap((group) => group.recommendations);

    return allRecs.sort(
      (a, b) =>
        priorityMap[b.priority as keyof typeof priorityMap] -
        priorityMap[a.priority as keyof typeof priorityMap],
    );
  }

  /**
   * Get quick wins (easy, high-impact recommendations)
   */
  getQuickWins(audit: SEOAudit) {
    const allRecs = audit.recommendations.flatMap((group) => group.recommendations);

    return allRecs
      .filter((rec) => rec.difficulty === "easy" && rec.estimatedImpact >= 6)
      .sort((a, b) => b.estimatedImpact - a.estimatedImpact)
      .slice(0, 5);
  }

  /**
   * Estimate impact of fixing issues
   */
  estimatePotentialGain(audit: SEOAudit): number {
    const { recommendations } = audit;
    const totalPotentialGain = recommendations.reduce(
      (sum, group) => sum + group.estimatedImpactIfFixed,
      0,
    );

    return Math.round(totalPotentialGain / Math.max(1, recommendations.length));
  }
}
