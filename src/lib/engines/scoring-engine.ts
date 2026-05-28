/**
 * Enterprise SEO Scoring Infrastructure
 * Calculates weighted, modular SEO scores with customizable factors
 */

import { v4 as uuidv4 } from "crypto";
import type {
  TechnicalAudit,
  SemanticAudit,
  CROAudit,
  SEOScores,
  ScoreBreakdown,
} from "@/lib/types/seo";

export interface ScoringWeights {
  technical: number;
  semantic: number;
  cro: number;
  content: number;
  trust: number;
  performance: number;
}

export const DEFAULT_WEIGHTS: ScoringWeights = {
  technical: 0.25,
  semantic: 0.25,
  cro: 0.20,
  content: 0.15,
  trust: 0.10,
  performance: 0.05,
};

export class ScoringEngine {
  constructor(private weights: ScoringWeights = DEFAULT_WEIGHTS) {}

  /**
   * Calculate comprehensive SEO scores
   */
  calculateScores(
    technical: TechnicalAudit,
    semantic: SemanticAudit,
    cro: CROAudit,
  ): SEOScores {
    const technicalScore = this.calculateTechnicalScore(technical);
    const semanticScore = this.calculateSemanticScore(semantic);
    const croScore = this.calculateCROScore(cro);
    const contentScore = this.calculateContentScore(semantic);
    const trustScore = this.calculateTrustScore(semantic, technical);
    const performanceScore = this.calculatePerformanceScore(technical, cro);

    const breakdowns = this.generateBreakdowns(
      technicalScore,
      semanticScore,
      croScore,
      contentScore,
      trustScore,
      performanceScore,
    );

    const overall = this.calculateWeightedScore([
      { score: technicalScore, weight: this.weights.technical },
      { score: semanticScore, weight: this.weights.semantic },
      { score: croScore, weight: this.weights.cro },
      { score: contentScore, weight: this.weights.content },
      { score: trustScore, weight: this.weights.trust },
      { score: performanceScore, weight: this.weights.performance },
    ]);

    return {
      technical: technicalScore,
      semantic: semanticScore,
      cro: croScore,
      content: contentScore,
      trust: trustScore,
      performance: performanceScore,
      overall,
      breakdowns,
    };
  }

  /**
   * Calculate Technical SEO Score (0-10)
   */
  private calculateTechnicalScore(audit: TechnicalAudit): 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 {
    let score = 10;

    // Deduct for meta tag issues
    const metaTagSeverity = this.calculateIssueSeverity(audit.metaTagsIssues.map((i) => i.severity));
    score -= metaTagSeverity * 0.5;

    // Deduct for heading issues
    const headingSeverity = this.calculateIssueSeverity(audit.headingIssues.map((i) => i.severity));
    score -= headingSeverity * 0.4;

    // Deduct for schema issues
    const schemaSeverity = this.calculateIssueSeverity(audit.schemaIssues.map((i) => i.severity));
    score -= schemaSeverity * 0.3;

    // Deduct for broken links
    score -= Math.min(2, audit.linkAnalysis.brokenLinks.length * 0.1);

    // Deduct for crawlability issues
    if (!audit.crawlability.robotsTxt) score -= 0.5;
    if (!audit.crawlability.sitemapXml) score -= 0.3;
    if (!audit.crawlability.indexable) score -= 1;

    // Deduct for mobile/performance
    if (!audit.mobileReady) score -= 1;
    if (audit.pageSpeed.lcp > 2500) score -= 1;

    return Math.max(0, Math.min(10, Math.round(score))) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  }

  /**
   * Calculate Semantic SEO Score (0-10)
   */
  private calculateSemanticScore(audit: SemanticAudit): 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 {
    let score = 5;

    // Bonus for semantic coverage
    score += audit.semanticCoverage / 2; // Max +5

    // Bonus for topical authority
    score += audit.topicalAuthority / 2; // Max +5

    // Deduct for poor entity distribution
    if (audit.entities.length < 3) score -= 1;

    // Deduct for missing topic clusters
    if (audit.topicClusters.length === 0) score -= 1;

    // Deduct for poor keyword distribution
    const avgDensity = audit.keywords.reduce((sum, k) => sum + k.density, 0) / audit.keywords.length;
    if (avgDensity < 0.5 || avgDensity > 3) score -= 1;

    return Math.max(0, Math.min(10, Math.round(score))) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  }

  /**
   * Calculate CRO Score (0-10)
   */
  private calculateCROScore(audit: CROAudit): 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 {
    let score = 0;

    // Weight component scores
    score += audit.visualHierarchy * 0.25;
    score += audit.readability * 0.25;
    score += audit.contentFlow * 0.20;
    score += audit.trustSignals * 0.15;
    score += audit.conversionOptimization.formOptimization * 0.10;
    score += audit.conversionOptimization.loadingOptimization * 0.05;

    // Deduct for UX issues
    const uxIssueSeverity = this.calculateIssueSeverity(audit.uxIssues.map((i) => i.severity));
    score -= uxIssueSeverity * 0.3;

    // Deduct for weak CTAs
    const weakCTAs = audit.ctaAnalysis.filter((cta) => cta.clarity < 5).length;
    score -= Math.min(1, weakCTAs * 0.2);

    return Math.max(0, Math.min(10, Math.round(score))) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  }

  /**
   * Calculate Content Quality Score (0-10)
   */
  private calculateContentScore(semantic: SemanticAudit): 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 {
    let score = 5;

    // Bonus for keyword optimization
    const wellOptimizedKeywords = semantic.keywords.filter(
      (k) => k.distribution !== "poor",
    ).length;
    score += Math.min(3, wellOptimizedKeywords * 0.6);

    // Bonus for topic depth
    const avgSubtopics = semantic.topicClusters.reduce(
      (sum, c) => sum + c.subtopics.length,
      0,
    ) / Math.max(1, semantic.topicClusters.length);
    if (avgSubtopics >= 5) score += 2;
    else if (avgSubtopics >= 3) score += 1;

    // Deduct for content gaps
    const totalGaps = semantic.topicClusters.reduce((sum, c) => sum + c.gaps.length, 0);
    score -= Math.min(2, totalGaps * 0.2);

    return Math.max(0, Math.min(10, Math.round(score))) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  }

  /**
   * Calculate Trust/EEAT Score (0-10)
   */
  private calculateTrustScore(semantic: SemanticAudit, technical: TechnicalAudit): 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 {
    let score = 0;

    // Weight EEAT components
    score += semantic.eeatSignals.expertise.score * 0.25;
    score += semantic.eeatSignals.authority.score * 0.25;
    score += semantic.eeatSignals.trustworthiness.score * 0.30;
    score += semantic.eeatSignals.experience.score * 0.20;

    // Bonus for crawlability indicators
    if (technical.crawlability.indexable) score += 0.5;
    if (technical.crawlability.robotsTxt) score += 0.25;

    return Math.max(0, Math.min(10, Math.round(score))) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  }

  /**
   * Calculate Performance Score (0-10)
   */
  private calculatePerformanceScore(technical: TechnicalAudit, cro: CROAudit): 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 {
    let score = 0;

    // LCP score (0-3.5 = 10, 3.5-2.5 = 8, 2.5-4 = 5, 4+ = 0)
    const { lcp } = technical.pageSpeed;
    if (lcp <= 1200) score += 10;
    else if (lcp <= 2500) score += 8;
    else if (lcp <= 4000) score += 5;
    else score += 0;

    // FID score (0-100ms = 10, 100-300ms = 5, 300+ = 0)
    const { fid } = technical.pageSpeed;
    if (fid <= 100) score += 0; // Already good
    else if (fid <= 300) score -= 2;
    else score -= 5;

    // CLS score (0-0.1 = 10, 0.1-0.25 = 5, 0.25+ = 0)
    const { cls } = technical.pageSpeed;
    if (cls <= 0.1) score += 0; // Already good
    else if (cls <= 0.25) score -= 2;
    else score -= 5;

    // Normalize
    return Math.max(0, Math.min(10, Math.round(score / 10))) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  }

  /**
   * Generate score breakdown with details
   */
  private generateBreakdowns(
    technical: number,
    semantic: number,
    cro: number,
    content: number,
    trust: number,
    performance: number,
  ): ScoreBreakdown[] {
    return [
      {
        category: "Technical SEO",
        score: technical as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        maxScore: 10,
        weight: this.weights.technical,
        issues: this.estimateIssueCount(technical),
      },
      {
        category: "Semantic SEO",
        score: semantic as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        maxScore: 10,
        weight: this.weights.semantic,
        issues: this.estimateIssueCount(semantic),
      },
      {
        category: "CRO & UX",
        score: cro as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        maxScore: 10,
        weight: this.weights.cro,
        issues: this.estimateIssueCount(cro),
      },
      {
        category: "Content Quality",
        score: content as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        maxScore: 10,
        weight: this.weights.content,
        issues: this.estimateIssueCount(content),
      },
      {
        category: "Trust & EEAT",
        score: trust as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        maxScore: 10,
        weight: this.weights.trust,
        issues: this.estimateIssueCount(trust),
      },
      {
        category: "Performance",
        score: performance as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        maxScore: 10,
        weight: this.weights.performance,
        issues: this.estimateIssueCount(performance),
      },
    ];
  }

  /**
   * Calculate weighted average score
   */
  private calculateWeightedScore(
    scores: Array<{ score: number; weight: number }>,
  ): 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 {
    const total = scores.reduce((sum, item) => sum + item.score * item.weight, 0);
    const totalWeight = scores.reduce((sum, item) => sum + item.weight, 0);

    return Math.round(total / totalWeight) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  }

  /**
   * Calculate aggregate severity from issues
   */
  private calculateIssueSeverity(severities: string[]): number {
    const severityMap = { critical: 4, high: 3, medium: 2, low: 1, info: 0 };
    const avg = severities.reduce((sum, sev) => sum + (severityMap[sev as keyof typeof severityMap] || 0), 0) / Math.max(1, severities.length);
    return avg;
  }

  /**
   * Estimate issue count based on score deficit
   */
  private estimateIssueCount(score: number): number {
    return Math.max(0, Math.ceil((10 - score) * 2));
  }

  /**
   * Normalize score to 0-10 range
   */
  private normalizeScore(value: number): number {
    return Math.max(0, Math.min(10, value));
  }
}
