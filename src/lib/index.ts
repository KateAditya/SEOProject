/**
 * RankForge SEO Intelligence Engine - Main Export
 * Complete enterprise-grade SEO analysis infrastructure
 */

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export * from "@/lib/types/seo";

// ============================================================================
// SCHEMA EXPORTS
// ============================================================================

export * from "@/lib/schemas/seo-schemas";

// ============================================================================
// ENGINE EXPORTS
// ============================================================================

export { TechnicalSEOEngine } from "@/lib/engines/technical-seo-engine";
export { SemanticSEOEngine } from "@/lib/engines/semantic-seo-engine";
export { CROUXEngine } from "@/lib/engines/cro-ux-engine";
export { ScoringEngine, DEFAULT_WEIGHTS } from "@/lib/engines/scoring-engine";
export { RecommendationEngine } from "@/lib/engines/recommendation-engine";

// ============================================================================
// SERVICE EXPORTS
// ============================================================================

export { AuditService } from "@/lib/services/audit-service";
export type { AuditProgressListener } from "@/lib/services/audit-service";

// ============================================================================
// UTILITY EXPORTS
// ============================================================================

export * from "@/lib/utils/seo-analysis";

// ============================================================================
// CONVENIENCE FUNCTIONS
// ============================================================================

import { AuditService } from "@/lib/services/audit-service";
import type { CrawlData, SEOAudit, AuditProgress } from "@/lib/types/seo";

/**
 * Create and run a complete SEO audit
 */
export async function runSEOAudit(crawlData: CrawlData): Promise<SEOAudit> {
  const service = new AuditService();
  return service.runAudit(crawlData);
}

/**
 * Run SEO audit with progress tracking
 */
export async function runSEOAuditWithProgress(
  crawlData: CrawlData,
  onProgress: (progress: AuditProgress) => void,
): Promise<SEOAudit> {
  const service = new AuditService();
  return service.runAudit(crawlData, {
    onProgress,
    onError: (error) => console.error("Audit error:", error),
    onComplete: () => {},
  });
}

/**
 * Get all engines in one place
 */
export function getAllEngines() {
  const { TechnicalSEOEngine } = require("@/lib/engines/technical-seo-engine");
  const { SemanticSEOEngine } = require("@/lib/engines/semantic-seo-engine");
  const { CROUXEngine } = require("@/lib/engines/cro-ux-engine");
  const { ScoringEngine } = require("@/lib/engines/scoring-engine");
  const { RecommendationEngine } = require("@/lib/engines/recommendation-engine");

  return {
    technical: new TechnicalSEOEngine(),
    semantic: new SemanticSEOEngine(),
    croUx: new CROUXEngine(),
    scoring: new ScoringEngine(),
    recommendations: new RecommendationEngine(),
  };
}
