/**
 * SEO Audit API Routes
 * Handles audit requests and websocket progress updates
 */

import { Router } from "itty-router";
import type { CrawlData, SEOAudit } from "@/lib/types/seo";
import { AuditService } from "@/lib/services/audit-service";
import { crawlDataSchema } from "@/lib/schemas/seo-schemas";

const router = Router();
const auditService = new AuditService();

// In-memory storage (would use database in production)
const auditStore = new Map<string, SEOAudit>();
const auditProgress = new Map<string, any>();

/**
 * POST /api/audits - Start a new SEO audit
 */
router.post("/api/audits", async (req: any) => {
  try {
    const body = await req.json();

    // Validate crawl data
    const crawlData = crawlDataSchema.parse(body);

    // Run audit with progress tracking
    const audit = await auditService.runAudit(crawlData, {
      onProgress: (progress) => {
        auditProgress.set(progress.auditId, progress);
      },
      onError: (error) => {
        console.error("Audit error:", error);
      },
      onComplete: (audit) => {
        auditStore.set(audit.id, audit);
        auditProgress.delete(audit.id);
      },
    });

    return new Response(JSON.stringify(audit), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return new Response(JSON.stringify({ error: message }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
});

/**
 * GET /api/audits/:id - Retrieve audit results
 */
router.get("/api/audits/:id", (req: any) => {
  const { id } = req.params;
  const audit = auditStore.get(id);

  if (!audit) {
    return new Response(JSON.stringify({ error: "Audit not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify(audit), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});

/**
 * GET /api/audits/:id/progress - Get audit progress
 */
router.get("/api/audits/:id/progress", (req: any) => {
  const { id } = req.params;
  const progress = auditProgress.get(id);

  if (!progress) {
    const audit = auditStore.get(id);
    if (!audit) {
      return new Response(JSON.stringify({ error: "Audit not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }
    // Completed
    return new Response(
      JSON.stringify({
        auditId: id,
        stage: "complete",
        progress: 100,
        currentTask: "Audit complete",
        startedAt: audit.timestamp,
        estimatedCompletion: audit.completedAt,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  return new Response(JSON.stringify(progress), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});

/**
 * GET /api/audits/:id/scores - Get only scores breakdown
 */
router.get("/api/audits/:id/scores", (req: any) => {
  const { id } = req.params;
  const audit = auditStore.get(id);

  if (!audit) {
    return new Response(JSON.stringify({ error: "Audit not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify(audit.scores), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});

/**
 * GET /api/audits/:id/recommendations - Get recommendations
 */
router.get("/api/audits/:id/recommendations", (req: any) => {
  const { id } = req.params;
  const audit = auditStore.get(id);

  if (!audit) {
    return new Response(JSON.stringify({ error: "Audit not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Optional: get quick wins or by priority
  const quickWins = auditService.getQuickWins(audit);
  const byPriority = auditService.getRecommendationsByPriority(audit);

  return new Response(
    JSON.stringify({
      recommendations: audit.recommendations,
      quickWins,
      byPriority,
      estimatedPotentialGain: auditService.estimatePotentialGain(audit),
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    },
  );
});

/**
 * GET /api/audits/:id/insights - Get audit insights
 */
router.get("/api/audits/:id/insights", (req: any) => {
  const { id } = req.params;
  const audit = auditStore.get(id);

  if (!audit) {
    return new Response(JSON.stringify({ error: "Audit not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify(audit.insights), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});

/**
 * GET /api/audits/:id/technical - Get technical audit details
 */
router.get("/api/audits/:id/technical", (req: any) => {
  const { id } = req.params;
  const audit = auditStore.get(id);

  if (!audit) {
    return new Response(JSON.stringify({ error: "Audit not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify(audit.technicalAudit), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});

/**
 * GET /api/audits/:id/semantic - Get semantic audit details
 */
router.get("/api/audits/:id/semantic", (req: any) => {
  const { id } = req.params;
  const audit = auditStore.get(id);

  if (!audit) {
    return new Response(JSON.stringify({ error: "Audit not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify(audit.semanticAudit), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});

/**
 * GET /api/audits/:id/cro - Get CRO audit details
 */
router.get("/api/audits/:id/cro", (req: any) => {
  const { id } = req.params;
  const audit = auditStore.get(id);

  if (!audit) {
    return new Response(JSON.stringify({ error: "Audit not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify(audit.croAudit), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});

/**
 * 404 handler
 */
router.all("*", () => {
  return new Response(JSON.stringify({ error: "Not found" }), {
    status: 404,
    headers: { "Content-Type": "application/json" },
  });
});

export default router;
