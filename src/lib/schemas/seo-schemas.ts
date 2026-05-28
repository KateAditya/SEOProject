/**
 * Zod validation schemas for all SEO audit data structures
 */

import { z } from "zod";

// ============================================================================
// SEVERITY AND SCORING SCHEMAS
// ============================================================================

export const severityLevelSchema = z.enum(["critical", "high", "medium", "low", "info"]);

export const scoreRangeSchema = z.number().min(0).max(10);

export const issueSeveritySchema = z.object({
  level: severityLevelSchema,
  impactScore: scoreRangeSchema,
  affectedPages: z.number().int().min(0),
  description: z.string(),
});

export const scoreBreakdownSchema = z.object({
  category: z.string(),
  score: scoreRangeSchema,
  maxScore: z.number(),
  weight: z.number().min(0).max(1),
  issues: z.number().int().min(0),
});

// ============================================================================
// TECHNICAL SEO SCHEMAS
// ============================================================================

export const metaTagTypeSchema = z.enum(["title", "description", "keywords", "robots", "canonical", "viewport"]);

export const metaTagIssueSchema = z.object({
  id: z.string().uuid(),
  type: metaTagTypeSchema,
  severity: severityLevelSchema,
  currentValue: z.string().optional(),
  recommendedValue: z.string().optional(),
  count: z.number().int().min(0),
  pages: z.array(z.string().url()),
});

export const headingStructureSchema = z.object({
  level: z.number().int().min(1).max(6) as z.ZodType<1 | 2 | 3 | 4 | 5 | 6>,
  content: z.string(),
  frequency: z.number().int().optional(),
  position: z.number().int().optional(),
});

export const headingIssueSchema = z.object({
  id: z.string().uuid(),
  severity: severityLevelSchema,
  issueType: z.enum(["missing-h1", "multiple-h1", "improper-hierarchy", "empty-heading"]),
  count: z.number().int().min(0),
  pages: z.array(z.string().url()),
  recommendation: z.string(),
});

export const brokenLinkSchema = z.object({
  url: z.string().url(),
  sourcePages: z.array(z.string().url()),
  statusCode: z.number().int(),
  lastChecked: z.date(),
});

export const redirectChainSchema = z.object({
  chain: z.array(z.string().url()),
  length: z.number().int().min(1),
  severity: severityLevelSchema,
});

export const linkAnalysisSchema = z.object({
  internalCount: z.number().int().min(0),
  externalCount: z.number().int().min(0),
  brokenLinks: z.array(brokenLinkSchema),
  redirectChains: z.array(redirectChainSchema),
  orphanedPages: z.array(z.string().url()),
});

export const schemaMarkupSchema = z.object({
  type: z.enum(["json-ld", "microdata", "rdfa"]),
  schema: z.string(),
  valid: z.boolean(),
  issues: z.array(z.string()).optional(),
});

export const schemaIssueSchema = z.object({
  id: z.string().uuid(),
  schemaType: z.string(),
  severity: severityLevelSchema,
  issueType: z.enum(["missing", "invalid", "incomplete", "opportunity"]),
  count: z.number().int().min(0),
  pages: z.array(z.string().url()),
  recommendation: z.string(),
});

export const technicalAuditSchema = z.object({
  id: z.string().uuid(),
  url: z.string().url(),
  timestamp: z.date(),
  metaTagsIssues: z.array(metaTagIssueSchema),
  headingIssues: z.array(headingIssueSchema),
  linkAnalysis: linkAnalysisSchema,
  schemaIssues: z.array(schemaIssueSchema),
  mobileReady: z.boolean(),
  pageSpeed: z.object({
    lcp: z.number().min(0),
    fid: z.number().min(0),
    cls: z.number().min(0),
  }),
  crawlability: z.object({
    robotsTxt: z.boolean(),
    sitemapXml: z.boolean(),
    indexable: z.boolean(),
  }),
});

// ============================================================================
// SEMANTIC SEO SCHEMAS
// ============================================================================

export const semanticEntitySchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  type: z.enum(["person", "location", "brand", "service", "product", "concept"]),
  mentions: z.number().int().min(0),
  sentiment: z.enum(["positive", "negative", "neutral"]).optional(),
  relatedEntities: z.array(z.string()),
});

export const topicClusterSchema = z.object({
  id: z.string().uuid(),
  mainTopic: z.string(),
  subtopics: z.array(z.string()),
  relatedKeywords: z.array(z.string()),
  semanticScore: scoreRangeSchema,
  contentPages: z.array(z.string().url()),
  gaps: z.array(z.string()),
});

export const keywordAnalysisSchema = z.object({
  keyword: z.string().min(1),
  searchIntent: z.enum(["informational", "navigational", "commercial", "transactional"]),
  semanticVariations: z.array(z.string()),
  density: z.number().min(0).max(1),
  distribution: z.enum(["poor", "good", "excellent"]),
  relatedKeywords: z.array(z.string()),
  opportunity: scoreRangeSchema,
});

export const eeatSignalsSchema = z.object({
  expertise: z.object({
    credentials: z.array(z.string()),
    publications: z.number().int().min(0),
    score: scoreRangeSchema,
  }),
  authority: z.object({
    backlinks: z.number().int().min(0),
    citations: z.number().int().min(0),
    score: scoreRangeSchema,
  }),
  trustworthiness: z.object({
    securitySignals: z.boolean(),
    privacyPolicy: z.boolean(),
    contactInfo: z.boolean(),
    score: scoreRangeSchema,
  }),
  experience: z.object({
    contentAge: z.number().int().min(0),
    updateFrequency: z.string(),
    userReviews: z.number().int().min(0),
    score: scoreRangeSchema,
  }),
  overallScore: scoreRangeSchema,
});

export const semanticAuditSchema = z.object({
  id: z.string().uuid(),
  url: z.string().url(),
  timestamp: z.date(),
  entities: z.array(semanticEntitySchema),
  topicClusters: z.array(topicClusterSchema),
  keywords: z.array(keywordAnalysisSchema),
  eeatSignals: eeatSignalsSchema,
  semanticCoverage: scoreRangeSchema,
  topicalAuthority: scoreRangeSchema,
});

// ============================================================================
// CRO & UX SCHEMAS
// ============================================================================

export const uiElementSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(["heading", "cta", "form", "image", "text", "section"]),
  position: z.object({
    x: z.number().min(0),
    y: z.number().min(0),
    width: z.number().min(0),
    height: z.number().min(0),
  }),
  visibility: z.enum(["above-fold", "middle", "below-fold"]),
  contrast: z.number().min(0).max(21),
  readability: scoreRangeSchema,
});

export const ctaAnalysisSchema = z.object({
  element: uiElementSchema,
  text: z.string(),
  color: z.string(),
  position: z.enum(["above-fold", "middle", "below-fold"]),
  visibility: scoreRangeSchema,
  clarity: scoreRangeSchema,
  urgency: scoreRangeSchema,
  issues: z.array(z.string()),
  recommendations: z.array(z.string()),
});

export const uxIssueSchema = z.object({
  id: z.string().uuid(),
  severity: severityLevelSchema,
  issueType: z.enum([
    "weak-cta",
    "poor-hierarchy",
    "low-contrast",
    "dense-content",
    "poor-spacing",
    "slow-performance",
    "broken-elements",
  ]),
  elements: z.array(uiElementSchema),
  impact: z.string(),
  recommendation: z.string(),
});

export const croAuditSchema = z.object({
  id: z.string().uuid(),
  url: z.string().url(),
  timestamp: z.date(),
  ctaAnalysis: z.array(ctaAnalysisSchema),
  uxIssues: z.array(uxIssueSchema),
  visualHierarchy: scoreRangeSchema,
  readability: scoreRangeSchema,
  contentFlow: scoreRangeSchema,
  trustSignals: scoreRangeSchema,
  conversionOptimization: z.object({
    formOptimization: scoreRangeSchema,
    loadingOptimization: scoreRangeSchema,
    deviceOptimization: scoreRangeSchema,
  }),
});

// ============================================================================
// COMPOSITE AUDIT SCHEMAS
// ============================================================================

export const auditRecommendationSchema = z.object({
  id: z.string().uuid(),
  category: z.enum(["technical", "semantic", "cro", "content", "schema", "performance"]),
  priority: z.enum(["critical", "high", "medium", "low"]),
  title: z.string(),
  description: z.string(),
  implementation: z.string(),
  estimatedImpact: scoreRangeSchema,
  difficulty: z.enum(["easy", "medium", "hard", "expert"]),
  pages: z.array(z.string().url()),
  relatedIssues: z.array(z.string().uuid()),
});

export const recommendationGroupSchema = z.object({
  id: z.string().uuid(),
  category: z.string(),
  recommendations: z.array(auditRecommendationSchema),
  estimatedImpactIfFixed: scoreRangeSchema,
  estimatedTimeToImplement: z.number().int().min(0),
});

export const seoScoresSchema = z.object({
  technical: scoreRangeSchema,
  semantic: scoreRangeSchema,
  cro: scoreRangeSchema,
  content: scoreRangeSchema,
  trust: scoreRangeSchema,
  performance: scoreRangeSchema,
  overall: scoreRangeSchema,
  breakdowns: z.array(scoreBreakdownSchema),
});

export const auditInsightSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(["strength", "weakness", "opportunity", "trend", "anomaly"]),
  title: z.string(),
  description: z.string(),
  dataPoints: z.array(z.string()),
  priority: scoreRangeSchema,
});

export const historicalComparisonSchema = z.object({
  previousScore: scoreRangeSchema,
  currentScore: scoreRangeSchema,
  improvement: z.number(),
  trend: z.enum(["improving", "declining", "stable"]),
  changedMetrics: z.array(z.string()),
});

export const seoAuditSchema = z.object({
  id: z.string().uuid(),
  url: z.string().url(),
  timestamp: z.date(),
  completedAt: z.date().optional(),
  status: z.enum(["pending", "in-progress", "completed", "failed"]),
  technicalAudit: technicalAuditSchema,
  semanticAudit: semanticAuditSchema,
  croAudit: croAuditSchema,
  scores: seoScoresSchema,
  recommendations: z.array(recommendationGroupSchema),
  insights: z.array(auditInsightSchema),
  historicalComparison: historicalComparisonSchema.optional(),
});

// ============================================================================
// AUDIT PROCESSING SCHEMAS
// ============================================================================

export const auditProgressSchema = z.object({
  auditId: z.string().uuid(),
  stage: z.enum(["queued", "extracting", "technical", "semantic", "cro", "scoring", "recommendations", "complete"]),
  progress: z.number().min(0).max(100),
  currentTask: z.string(),
  startedAt: z.date(),
  estimatedCompletion: z.date().optional(),
});

export const auditSnapshotSchema = z.object({
  id: z.string().uuid(),
  auditId: z.string().uuid(),
  timestamp: z.date(),
  scores: seoScoresSchema,
  issueCount: z.number().int().min(0),
  recommendationCount: z.number().int().min(0),
});

export const crawlDataSchema = z.object({
  url: z.string().url(),
  statusCode: z.number().int(),
  headers: z.record(z.string()),
  html: z.string(),
  metadata: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    canonical: z.string().url().optional(),
    robots: z.string().optional(),
    viewport: z.string().optional(),
    openGraph: z.record(z.string()).optional(),
    twitterCard: z.record(z.string()).optional(),
  }),
  links: z.object({
    internal: z.array(z.string().url()),
    external: z.array(z.string().url()),
  }),
  images: z.array(
    z.object({
      src: z.string().url(),
      alt: z.string().optional(),
      title: z.string().optional(),
    }),
  ),
  performance: z.object({
    loadTime: z.number().min(0),
    lcp: z.number().min(0),
    fid: z.number().min(0),
    cls: z.number().min(0),
  }).optional(),
});
