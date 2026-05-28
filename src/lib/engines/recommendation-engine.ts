/**
 * AI Recommendation Engine
 * Generates prioritized, actionable SEO recommendations with impact estimation
 */

import { v4 as uuidv4 } from "crypto";
import type {
  TechnicalAudit,
  SemanticAudit,
  CROAudit,
  AuditRecommendation,
  RecommendationGroup,
  SEOScores,
} from "@/lib/types/seo";

export class RecommendationEngine {
  /**
   * Generate comprehensive recommendations
   */
  generateRecommendations(
    technical: TechnicalAudit,
    semantic: SemanticAudit,
    cro: CROAudit,
    scores: SEOScores,
  ): RecommendationGroup[] {
    const recommendations: AuditRecommendation[] = [];

    // Generate technical recommendations
    recommendations.push(...this.generateTechnicalRecommendations(technical, scores.technical));

    // Generate semantic recommendations
    recommendations.push(...this.generateSemanticRecommendations(semantic, scores.semantic));

    // Generate CRO recommendations
    recommendations.push(...this.generateCRORecommendations(cro, scores.cro));

    // Generate content recommendations
    recommendations.push(...this.generateContentRecommendations(semantic, scores.content));

    // Group and prioritize recommendations
    return this.groupAndPrioritizeRecommendations(recommendations);
  }

  /**
   * Generate technical SEO recommendations
   */
  private generateTechnicalRecommendations(
    audit: TechnicalAudit,
    score: number,
  ): AuditRecommendation[] {
    const recommendations: AuditRecommendation[] = [];

    // Meta tag recommendations
    audit.metaTagsIssues.forEach((issue) => {
      recommendations.push({
        id: uuidv4(),
        category: "technical",
        priority: issue.severity === "critical" ? "critical" : issue.severity === "high" ? "high" : "medium",
        title: `Fix ${issue.type} tag issue`,
        description: issue.description || `The ${issue.type} tag needs optimization`,
        implementation: `Update ${issue.type} to: "${issue.recommendedValue}"`,
        estimatedImpact: (issue.severity === "critical" ? 8 : 5) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        difficulty: "easy",
        pages: issue.pages,
        relatedIssues: [],
      });
    });

    // Heading structure recommendations
    audit.headingIssues.forEach((issue) => {
      let title = "";
      let implementation = "";

      if (issue.issueType === "missing-h1") {
        title = "Add H1 heading";
        implementation = "Add a single H1 tag as the main page heading containing primary keyword";
      } else if (issue.issueType === "multiple-h1") {
        title = "Remove multiple H1 tags";
        implementation = "Keep only one H1 tag per page for proper semantic structure";
      } else if (issue.issueType === "improper-hierarchy") {
        title = "Fix heading hierarchy";
        implementation = "Ensure H2s follow H1, H3s follow H2, etc. in logical order";
      }

      recommendations.push({
        id: uuidv4(),
        category: "technical",
        priority: issue.severity === "critical" ? "critical" : "high",
        title,
        description: issue.recommendation,
        implementation,
        estimatedImpact: 7 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        difficulty: "easy",
        pages: issue.pages,
        relatedIssues: [],
      });
    });

    // Schema markup recommendations
    audit.schemaIssues.forEach((issue) => {
      if (issue.issueType === "missing") {
        recommendations.push({
          id: uuidv4(),
          category: "schema",
          priority: "high",
          title: `Add ${issue.schemaType} schema`,
          description: issue.recommendation,
          implementation: `Implement ${issue.schemaType} schema markup using JSON-LD`,
          estimatedImpact: 6 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
          difficulty: "medium",
          pages: issue.pages,
          relatedIssues: [],
        });
      }
    });

    // Link optimization recommendations
    if (audit.linkAnalysis.brokenLinks.length > 0) {
      recommendations.push({
        id: uuidv4(),
        category: "technical",
        priority: "high",
        title: "Fix broken internal links",
        description: `${audit.linkAnalysis.brokenLinks.length} broken links detected`,
        implementation: "Update or remove links pointing to non-existent pages",
        estimatedImpact: 5 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        difficulty: "medium",
        pages: audit.linkAnalysis.brokenLinks.flatMap((bl) => bl.sourcePages),
        relatedIssues: [],
      });
    }

    // Mobile optimization recommendation
    if (!audit.mobileReady) {
      recommendations.push({
        id: uuidv4(),
        category: "technical",
        priority: "critical",
        title: "Implement mobile responsive design",
        description: "Page is not properly optimized for mobile devices",
        implementation: "Ensure viewport meta tag and responsive CSS media queries",
        estimatedImpact: 8 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        difficulty: "hard",
        pages: [audit.url],
        relatedIssues: [],
      });
    }

    // Performance recommendations
    if (audit.pageSpeed.lcp > 2500) {
      recommendations.push({
        id: uuidv4(),
        category: "performance",
        priority: "high",
        title: "Improve Largest Contentful Paint (LCP)",
        description: `Current LCP: ${audit.pageSpeed.lcp}ms (Target: <2.5s)`,
        implementation: "Optimize images, minimize JavaScript, enable caching, use CDN",
        estimatedImpact: 7 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        difficulty: "hard",
        pages: [audit.url],
        relatedIssues: [],
      });
    }

    return recommendations;
  }

  /**
   * Generate semantic SEO recommendations
   */
  private generateSemanticRecommendations(
    audit: SemanticAudit,
    score: number,
  ): AuditRecommendation[] {
    const recommendations: AuditRecommendation[] = [];

    // Entity expansion recommendations
    if (audit.entities.length < 5) {
      recommendations.push({
        id: uuidv4(),
        category: "semantic",
        priority: "medium",
        title: "Expand semantic entities coverage",
        description: `Only ${audit.entities.length} entities found. Add more related entities for better semantic understanding.`,
        implementation: "Introduce more named entities (people, organizations, locations, products)",
        estimatedImpact: 5 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        difficulty: "medium",
        pages: [audit.url],
        relatedIssues: [],
      });
    }

    // Topic cluster recommendations
    audit.topicClusters.forEach((cluster) => {
      if (cluster.gaps.length > 0) {
        recommendations.push({
          id: uuidv4(),
          category: "semantic",
          priority: "medium",
          title: `Address content gaps in "${cluster.mainTopic}"`,
          description: `Missing subtopics: ${cluster.gaps.join(", ")}`,
          implementation: `Create content covering: ${cluster.gaps.slice(0, 3).join(", ")}`,
          estimatedImpact: 6 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
          difficulty: "medium",
          pages: cluster.contentPages,
          relatedIssues: [],
        });
      }
    });

    // Keyword optimization recommendations
    audit.keywords.forEach((kw) => {
      if (kw.distribution === "poor") {
        recommendations.push({
          id: uuidv4(),
          category: "semantic",
          priority: "medium",
          title: `Optimize keyword: "${kw.keyword}"`,
          description: `Keyword density is suboptimal. Current: ${(kw.density * 100).toFixed(2)}%`,
          implementation: "Naturally incorporate keyword variations in headings, body text, and anchor text",
          estimatedImpact: 5 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
          difficulty: "easy",
          pages: [audit.url],
          relatedIssues: [],
        });
      }
    });

    // EEAT recommendations
    const eeatScore = audit.eeatSignals.overallScore;
    if (eeatScore < 7) {
      const improvements: string[] = [];

      if (audit.eeatSignals.expertise.score < 6) {
        improvements.push("Add author credentials and expertise indicators");
      }
      if (audit.eeatSignals.authority.score < 6) {
        improvements.push("Build more quality backlinks and citations");
      }
      if (audit.eeatSignals.trustworthiness.score < 6) {
        improvements.push("Add trust signals: SSL cert, privacy policy, contact info");
      }

      recommendations.push({
        id: uuidv4(),
        category: "semantic",
        priority: "high",
        title: "Strengthen EEAT signals",
        description: `EEAT score: ${eeatScore}/10. Improve Expertise, Authority, Experience, and Trustworthiness.`,
        implementation: improvements.join("; "),
        estimatedImpact: 7 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        difficulty: "medium",
        pages: [audit.url],
        relatedIssues: [],
      });
    }

    return recommendations;
  }

  /**
   * Generate CRO recommendations
   */
  private generateCRORecommendations(audit: CROAudit, score: number): AuditRecommendation[] {
    const recommendations: AuditRecommendation[] = [];

    // CTA visibility recommendations
    const belowFoldCTAs = audit.ctaAnalysis.filter((cta) => cta.position !== "above-fold");
    if (belowFoldCTAs.length > 0) {
      recommendations.push({
        id: uuidv4(),
        category: "cro",
        priority: "high",
        title: "Move CTAs above the fold",
        description: `${belowFoldCTAs.length} CTAs are not visible without scrolling`,
        implementation: "Reposition primary CTA within the first viewport",
        estimatedImpact: 7 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        difficulty: "medium",
        pages: [audit.url],
        relatedIssues: [],
      });
    }

    // Visual hierarchy recommendations
    if (audit.visualHierarchy < 6) {
      recommendations.push({
        id: uuidv4(),
        category: "cro",
        priority: "high",
        title: "Improve visual hierarchy",
        description: "Page lacks clear visual structure and focal points",
        implementation: "Use size, color, whitespace to guide user attention to key content",
        estimatedImpact: 6 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        difficulty: "medium",
        pages: [audit.url],
        relatedIssues: [],
      });
    }

    // Form optimization recommendations
    const formOptScore = audit.conversionOptimization.formOptimization;
    if (formOptScore < 6) {
      recommendations.push({
        id: uuidv4(),
        category: "cro",
        priority: "medium",
        title: "Optimize form fields",
        description: "Form conversion optimization score is low",
        implementation: "Reduce number of fields, use clear labels, add progress indicators",
        estimatedImpact: 5 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        difficulty: "easy",
        pages: [audit.url],
        relatedIssues: [],
      });
    }

    // Loading optimization
    const loadingScore = audit.conversionOptimization.loadingOptimization;
    if (loadingScore < 6) {
      recommendations.push({
        id: uuidv4(),
        category: "performance",
        priority: "high",
        title: "Optimize page load speed",
        description: "Slow loading negatively impacts user experience and conversions",
        implementation: "Enable compression, lazy load images, minimize CSS/JS, use CDN",
        estimatedImpact: 7 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        difficulty: "hard",
        pages: [audit.url],
        relatedIssues: [],
      });
    }

    // UX issue recommendations
    audit.uxIssues.forEach((issue) => {
      recommendations.push({
        id: uuidv4(),
        category: "cro",
        priority: issue.severity === "critical" ? "critical" : issue.severity === "high" ? "high" : "medium",
        title: `Fix UX issue: ${issue.issueType}`,
        description: issue.impact,
        implementation: issue.recommendation,
        estimatedImpact: (issue.severity === "high" ? 7 : 5) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        difficulty: "medium",
        pages: [audit.url],
        relatedIssues: [],
      });
    });

    return recommendations;
  }

  /**
   * Generate content recommendations
   */
  private generateContentRecommendations(audit: SemanticAudit, score: number): AuditRecommendation[] {
    const recommendations: AuditRecommendation[] = [];

    // Keyword research recommendations
    const lowOpportunityKeywords = audit.keywords.filter((k) => k.opportunity < 5);
    if (lowOpportunityKeywords.length > 0) {
      recommendations.push({
        id: uuidv4(),
        category: "content",
        priority: "medium",
        title: "Research higher-opportunity keywords",
        description: `${lowOpportunityKeywords.length} keywords have low opportunity scores`,
        implementation: "Use SEO tools to find higher-volume, lower-competition keywords to target",
        estimatedImpact: 6 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        difficulty: "easy",
        pages: [audit.url],
        relatedIssues: [],
      });
    }

    // Content depth recommendations
    const avgGaps = audit.topicClusters.reduce((sum, c) => sum + c.gaps.length, 0) / Math.max(1, audit.topicClusters.length);
    if (avgGaps > 2) {
      recommendations.push({
        id: uuidv4(),
        category: "content",
        priority: "medium",
        title: "Expand content depth",
        description: `Average of ${avgGaps.toFixed(1)} content gaps per topic cluster`,
        implementation: "Create pillar content and topic clusters to improve semantic depth",
        estimatedImpact: 7 as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        difficulty: "hard",
        pages: [audit.url],
        relatedIssues: [],
      });
    }

    return recommendations;
  }

  /**
   * Group recommendations by category and prioritize
   */
  private groupAndPrioritizeRecommendations(
    recommendations: AuditRecommendation[],
  ): RecommendationGroup[] {
    const categories = new Map<string, AuditRecommendation[]>();

    // Group by category
    recommendations.forEach((rec) => {
      if (!categories.has(rec.category)) {
        categories.set(rec.category, []);
      }
      categories.get(rec.category)!.push(rec);
    });

    // Sort and create groups
    const groups: RecommendationGroup[] = [];

    categories.forEach((recs, category) => {
      // Sort by priority (critical > high > medium > low)
      const priorityMap = { critical: 4, high: 3, medium: 2, low: 1 };
      recs.sort((a, b) => {
        const aPriority = priorityMap[a.priority as keyof typeof priorityMap];
        const bPriority = priorityMap[b.priority as keyof typeof priorityMap];
        return bPriority - aPriority;
      });

      // Calculate group metrics
      const estimatedImpact = Math.round(
        recs.reduce((sum, r) => sum + r.estimatedImpact, 0) / recs.length,
      ) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

      const estimatedTime = recs.reduce((sum, r) => {
        const timeMap = { easy: 2, medium: 8, hard: 20, expert: 40 };
        return sum + timeMap[r.difficulty as keyof typeof timeMap];
      }, 0);

      groups.push({
        id: uuidv4(),
        category,
        recommendations: recs,
        estimatedImpactIfFixed: estimatedImpact,
        estimatedTimeToImplement: estimatedTime,
      });
    });

    // Sort groups by impact
    return groups.sort((a, b) => b.estimatedImpactIfFixed - a.estimatedImpactIfFixed);
  }
}
