/**
 * Core SEO Data Types for RankForge Intelligence Engine
 * Defines all domain models for the enterprise SEO system
 */

// ============================================================================
// SEVERITY AND SCORING TYPES
// ============================================================================

export type SeverityLevel = "critical" | "high" | "medium" | "low" | "info";

export type ScoreRange = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface IssueSeverity {
  level: SeverityLevel;
  impactScore: ScoreRange;
  affectedPages: number;
  description: string;
}

export interface ScoreBreakdown {
  category: string;
  score: ScoreRange;
  maxScore: number;
  weight: number;
  issues: number;
}

// ============================================================================
// TECHNICAL SEO TYPES
// ============================================================================

export type MetaTagType = "title" | "description" | "keywords" | "robots" | "canonical" | "viewport";

export interface MetaTagIssue {
  id: string;
  type: MetaTagType;
  severity: SeverityLevel;
  currentValue?: string;
  recommendedValue?: string;
  count: number;
  pages: string[];
}

export interface HeadingStructure {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  content: string;
  frequency?: number;
  position?: number;
}

export interface HeadingIssue {
  id: string;
  severity: SeverityLevel;
  issueType: "missing-h1" | "multiple-h1" | "improper-hierarchy" | "empty-heading";
  count: number;
  pages: string[];
  recommendation: string;
}

export interface LinkAnalysis {
  internalCount: number;
  externalCount: number;
  brokenLinks: BrokenLink[];
  redirectChains: RedirectChain[];
  orphanedPages: string[];
}

export interface BrokenLink {
  url: string;
  sourcePages: string[];
  statusCode: number;
  lastChecked: Date;
}

export interface RedirectChain {
  chain: string[];
  length: number;
  severity: SeverityLevel;
}

export interface SchemaMarkup {
  type: "json-ld" | "microdata" | "rdfa";
  schema: string;
  valid: boolean;
  issues?: string[];
}

export interface SchemaIssue {
  id: string;
  schemaType: string;
  severity: SeverityLevel;
  issueType: "missing" | "invalid" | "incomplete" | "opportunity";
  count: number;
  pages: string[];
  recommendation: string;
}

export interface TechnicalAudit {
  id: string;
  url: string;
  timestamp: Date;
  metaTagsIssues: MetaTagIssue[];
  headingIssues: HeadingIssue[];
  linkAnalysis: LinkAnalysis;
  schemaIssues: SchemaIssue[];
  mobileReady: boolean;
  pageSpeed: {
    lcp: number;
    fid: number;
    cls: number;
  };
  crawlability: {
    robotsTxt: boolean;
    sitemapXml: boolean;
    indexable: boolean;
  };
}

// ============================================================================
// SEMANTIC SEO TYPES
// ============================================================================

export interface SemanticEntity {
  id: string;
  name: string;
  type: "person" | "location" | "brand" | "service" | "product" | "concept";
  mentions: number;
  sentiment?: "positive" | "negative" | "neutral";
  relatedEntities: string[];
  frequency: Map<string, number>;
}

export interface TopicCluster {
  id: string;
  mainTopic: string;
  subtopics: string[];
  relatedKeywords: string[];
  semanticScore: ScoreRange;
  contentPages: string[];
  gaps: string[];
}

export interface KeywordAnalysis {
  keyword: string;
  searchIntent: "informational" | "navigational" | "commercial" | "transactional";
  semanticVariations: string[];
  density: number;
  distribution: "poor" | "good" | "excellent";
  relatedKeywords: string[];
  opportunity: ScoreRange;
}

export interface EEATSignals {
  expertise: {
    credentials: string[];
    publications: number;
    score: ScoreRange;
  };
  authority: {
    backlinks: number;
    citations: number;
    score: ScoreRange;
  };
  trustworthiness: {
    securitySignals: boolean;
    privacyPolicy: boolean;
    contactInfo: boolean;
    score: ScoreRange;
  };
  experience: {
    contentAge: number;
    updateFrequency: string;
    userReviews: number;
    score: ScoreRange;
  };
  overallScore: ScoreRange;
}

export interface SemanticAudit {
  id: string;
  url: string;
  timestamp: Date;
  entities: SemanticEntity[];
  topicClusters: TopicCluster[];
  keywords: KeywordAnalysis[];
  eeatSignals: EEATSignals;
  semanticCoverage: ScoreRange;
  topicalAuthority: ScoreRange;
}

// ============================================================================
// CRO & UX TYPES
// ============================================================================

export interface UIElement {
  id: string;
  type: "heading" | "cta" | "form" | "image" | "text" | "section";
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  visibility: "above-fold" | "middle" | "below-fold";
  contrast: number;
  readability: ScoreRange;
}

export interface CTAAnalysis {
  element: UIElement;
  text: string;
  color: string;
  position: "above-fold" | "middle" | "below-fold";
  visibility: ScoreRange;
  clarity: ScoreRange;
  urgency: ScoreRange;
  issues: string[];
  recommendations: string[];
}

export interface UXIssue {
  id: string;
  severity: SeverityLevel;
  issueType:
    | "weak-cta"
    | "poor-hierarchy"
    | "low-contrast"
    | "dense-content"
    | "poor-spacing"
    | "slow-performance"
    | "broken-elements";
  elements: UIElement[];
  impact: string;
  recommendation: string;
}

export interface CROAudit {
  id: string;
  url: string;
  timestamp: Date;
  ctaAnalysis: CTAAnalysis[];
  uxIssues: UXIssue[];
  visualHierarchy: ScoreRange;
  readability: ScoreRange;
  contentFlow: ScoreRange;
  trustSignals: ScoreRange;
  conversionOptimization: {
    formOptimization: ScoreRange;
    loadingOptimization: ScoreRange;
    deviceOptimization: ScoreRange;
  };
}

// ============================================================================
// COMPOSITE AUDIT TYPES
// ============================================================================

export interface AuditRecommendation {
  id: string;
  category:
    | "technical"
    | "semantic"
    | "cro"
    | "content"
    | "schema"
    | "performance";
  priority: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  implementation: string;
  estimatedImpact: ScoreRange;
  difficulty: "easy" | "medium" | "hard" | "expert";
  pages: string[];
  relatedIssues: string[];
}

export interface RecommendationGroup {
  id: string;
  category: string;
  recommendations: AuditRecommendation[];
  estimatedImpactIfFixed: ScoreRange;
  estimatedTimeToImplement: number;
}

export interface SEOScores {
  technical: ScoreRange;
  semantic: ScoreRange;
  cro: ScoreRange;
  content: ScoreRange;
  trust: ScoreRange;
  performance: ScoreRange;
  overall: ScoreRange;
  breakdowns: ScoreBreakdown[];
}

export interface SEOAudit {
  id: string;
  url: string;
  timestamp: Date;
  completedAt?: Date;
  status: "pending" | "in-progress" | "completed" | "failed";
  technicalAudit: TechnicalAudit;
  semanticAudit: SemanticAudit;
  croAudit: CROAudit;
  scores: SEOScores;
  recommendations: RecommendationGroup[];
  insights: AuditInsight[];
  historicalComparison?: HistoricalComparison;
}

export interface AuditInsight {
  id: string;
  type:
    | "strength"
    | "weakness"
    | "opportunity"
    | "trend"
    | "anomaly";
  title: string;
  description: string;
  dataPoints: string[];
  priority: ScoreRange;
}

export interface HistoricalComparison {
  previousScore: ScoreRange;
  currentScore: ScoreRange;
  improvement: number;
  trend: "improving" | "declining" | "stable";
  changedMetrics: string[];
}

// ============================================================================
// AUDIT PROCESSING TYPES
// ============================================================================

export interface AuditProgress {
  auditId: string;
  stage: "queued" | "extracting" | "technical" | "semantic" | "cro" | "scoring" | "recommendations" | "complete";
  progress: number;
  currentTask: string;
  startedAt: Date;
  estimatedCompletion?: Date;
}

export interface AuditSnapshot {
  id: string;
  auditId: string;
  timestamp: Date;
  scores: SEOScores;
  issueCount: number;
  recommendationCount: number;
}

export interface CrawlData {
  url: string;
  statusCode: number;
  headers: Record<string, string>;
  html: string;
  metadata: {
    title?: string;
    description?: string;
    canonical?: string;
    robots?: string;
    viewport?: string;
    openGraph?: Record<string, string>;
    twitterCard?: Record<string, string>;
  };
  links: {
    internal: string[];
    external: string[];
  };
  images: {
    src: string;
    alt?: string;
    title?: string;
  }[];
  performance?: {
    loadTime: number;
    lcp: number;
    fid: number;
    cls: number;
  };
}
