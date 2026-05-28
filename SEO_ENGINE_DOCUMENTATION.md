# RankForge SEO Intelligence Engine - Phase 4 Documentation

## Overview

The RankForge SEO Intelligence Engine is an enterprise-grade, AI-powered platform for comprehensive SEO analysis and optimization. Phase 4 implements the complete intelligence layer consisting of six core systems:

1. **Technical SEO Engine** - Analyzes meta tags, headings, links, schema markup, and crawlability
2. **Semantic SEO Engine** - Performs NLP-based entity extraction, topic clustering, keyword analysis, and EEAT evaluation
3. **CRO & UX Intelligence Engine** - Analyzes conversion optimization, user experience, and visual hierarchy
4. **Enterprise Scoring Infrastructure** - Calculates weighted, modular SEO scores
5. **AI Recommendation Engine** - Generates prioritized, actionable recommendations
6. **SEO Intelligence Pipelines** - Orchestrates the complete audit workflow

## Architecture

### Core Systems

```
┌─────────────────────────────────────────────────────────┐
│              SEO Analysis Request                       │
└──────────────────────┬──────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        │              │              │
        ▼              ▼              ▼
   ┌────────┐    ┌────────┐    ┌────────┐
   │ Crawl  │    │Extract │    │Validate│
   │Request │    │Metadata│    │  Data  │
   └────────┘    └────────┘    └────────┘
        │              │              │
        └──────────────┼──────────────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
        ▼                             ▼
   ┌─────────────────┐         ┌─────────────────┐
   │  Technical SEO  │         │  Semantic SEO   │
   │     Engine      │         │     Engine      │
   └─────────────────┘         └─────────────────┘
        │                             │
        │     ┌──────────────────┐    │
        │     │  CRO & UX Engine │    │
        │     └──────────────────┘    │
        │                             │
        └──────────────┬──────────────┘
                       │
                       ▼
              ┌──────────────────┐
              │ Scoring Engine   │
              └──────────────────┘
                       │
                       ▼
           ┌──────────────────────┐
           │ Recommendation Engine │
           └──────────────────────┘
                       │
                       ▼
            ┌────────────────────┐
            │   Audit Results    │
            │  + Insights + Data │
            └────────────────────┘
```

## Data Models

### Core Audit Types

#### SEOAudit
The main audit object containing all analysis results.

```typescript
interface SEOAudit {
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
```

### Technical SEO Audit

Analyzes:
- **Meta Tags**: Title, description, robots, canonical, viewport
- **Heading Structure**: H1-H6 hierarchy and organization
- **Link Analysis**: Internal, external, broken, redirect chains
- **Schema Markup**: JSON-LD, Microdata, RDFa validation
- **Mobile Readiness**: Viewport, responsive design
- **Crawlability**: robots.txt, sitemap.xml, indexability
- **Performance**: LCP, FID, CLS metrics

### Semantic SEO Audit

Analyzes:
- **Entity Extraction**: People, locations, brands, services, products
- **Topic Clustering**: Main topics, subtopics, related keywords
- **Keyword Analysis**: Search intent, density, distribution, variations
- **EEAT Signals**: Expertise, Authority, Experience, Trustworthiness
- **Semantic Coverage**: Entity and topic interconnection
- **Topical Authority**: Content depth and comprehensiveness

### CRO & UX Audit

Analyzes:
- **CTA Elements**: Button text, visibility, clarity, urgency
- **Visual Hierarchy**: Heading structure, spacing, emphasis
- **Readability**: Text length, paragraph structure, contrast
- **Content Flow**: Logical progression and transitions
- **Trust Signals**: Security, privacy, contact info
- **Form Optimization**: Field count, labels, progression
- **Performance Impact**: Load time effects on UX

### Scoring System

Weighted score calculation across 6 categories:
- **Technical SEO**: 25%
- **Semantic SEO**: 25%
- **CRO & UX**: 20%
- **Content Quality**: 15%
- **Trust & EEAT**: 10%
- **Performance**: 5%

Each category scored 0-10, final score is weighted average.

### Recommendation Engine

Generates prioritized recommendations with:
- **Priority**: Critical, High, Medium, Low
- **Category**: Technical, Semantic, CRO, Content, Schema, Performance
- **Difficulty**: Easy, Medium, Hard, Expert
- **Impact**: Estimated score improvement (0-10)
- **Implementation**: Step-by-step fix guidance
- **Affected Pages**: Which pages need the fix

Recommendations are grouped by category and sorted by:
1. Impact potential
2. Implementation difficulty
3. Pages affected

## API Endpoints

### Start Audit
```
POST /api/audits
Content-Type: application/json

{
  "url": "https://example.com",
  "statusCode": 200,
  "headers": {...},
  "html": "<html>...</html>",
  "metadata": {...},
  "links": {...},
  "images": [...],
  "performance": {...}
}

Response: SEOAudit
```

### Get Audit Results
```
GET /api/audits/:id
Response: SEOAudit
```

### Get Audit Progress
```
GET /api/audits/:id/progress
Response: AuditProgress
```

### Get Scores Only
```
GET /api/audits/:id/scores
Response: SEOScores
```

### Get Recommendations
```
GET /api/audits/:id/recommendations
Response: {
  recommendations: RecommendationGroup[],
  quickWins: Recommendation[],
  byPriority: Recommendation[],
  estimatedPotentialGain: number
}
```

### Get Insights
```
GET /api/audits/:id/insights
Response: AuditInsight[]
```

### Get Technical Details
```
GET /api/audits/:id/technical
Response: TechnicalAudit
```

### Get Semantic Details
```
GET /api/audits/:id/semantic
Response: SemanticAudit
```

### Get CRO Details
```
GET /api/audits/:id/cro
Response: CROAudit
```

## Usage Examples

### Running an Audit

```typescript
import { AuditService } from "@/lib/services/audit-service";
import type { CrawlData } from "@/lib/types/seo";

const auditService = new AuditService();

const crawlData: CrawlData = {
  url: "https://example.com/page",
  statusCode: 200,
  headers: { /* ... */ },
  html: "<!-- page HTML -->",
  metadata: {
    title: "Page Title",
    description: "Page description",
    canonical: "https://example.com/page"
  },
  links: {
    internal: ["https://example.com/about"],
    external: ["https://external.com"]
  },
  images: [
    { src: "https://example.com/image.jpg", alt: "Image" }
  ]
};

// Run audit with progress tracking
const audit = await auditService.runAudit(crawlData, {
  onProgress: (progress) => {
    console.log(`${progress.stage}: ${progress.progress}%`);
  },
  onError: (error) => console.error(error),
  onComplete: (audit) => console.log("Complete", audit.scores.overall)
});
```

### Getting Recommendations

```typescript
// Get quick wins (easy, high-impact)
const quickWins = auditService.getQuickWins(audit);

// Get all recommendations by priority
const byPriority = auditService.getRecommendationsByPriority(audit);

// Estimate potential improvement
const potentialGain = auditService.estimatePotentialGain(audit);
```

### Analyzing Components

```typescript
import { TechnicalSEOEngine } from "@/lib/engines/technical-seo-engine";
import { SemanticSEOEngine } from "@/lib/engines/semantic-seo-engine";
import { CROUXEngine } from "@/lib/engines/cro-ux-engine";

const technicalEngine = new TechnicalSEOEngine();
const semanticEngine = new SemanticSEOEngine();
const crouxEngine = new CROUXEngine();

// Individual analysis
const technical = await technicalEngine.analyze(crawlData);
const semantic = await semanticEngine.analyze(crawlData);
const cro = await crouxEngine.analyze(crawlData);
```

## Integration Points

### Database Schema
SQL schema provided in `/src/lib/schemas/db-schema.sql`:
- Audit storage
- Issue tracking
- Recommendation history
- Score snapshots for trends
- Insight persistence

### WebSocket/Real-time Updates
Progress updates streamed during audit:
```typescript
{
  auditId: "uuid",
  stage: "semantic",
  progress: 50,
  currentTask: "Extracting entities...",
  startedAt: Date,
  estimatedCompletion: Date
}
```

### Utility Functions
Helper functions in `/src/lib/utils/seo-analysis.ts`:
- Text extraction and analysis
- Readability scoring
- URL and image analysis
- Keyword density calculation
- Heading structure analysis

## Scoring Methodology

### Technical SEO Score (0-10)
- Base: 10
- Deductions: Meta tag issues (-0.5), Heading issues (-0.4), Schema issues (-0.3)
- Deductions: Broken links (-0.1 per), Mobile readiness (-1), Performance (-1)
- Final: Normalized to 0-10

### Semantic SEO Score (0-10)
- Base: 5
- Bonus: Semantic coverage (up to +5), Topical authority (up to +5)
- Deductions: Poor entity distribution (-1), No topic clusters (-1), Poor keyword distribution (-1)

### CRO Score (0-10)
- Components: Visual hierarchy (0.25), Readability (0.25), Content flow (0.20), Trust (0.15)
- Form optimization (0.10), Loading optimization (0.05)
- Deductions for UX issues and weak CTAs

### Content Quality (0-10)
- Bonus: Well-optimized keywords (+0.6 per), Topic depth (+1-2)
- Deductions: Content gaps (-0.2 per)

### Trust & EEAT (0-10)
- Expertise (0.25), Authority (0.25), Trustworthiness (0.30), Experience (0.20)
- Bonus for crawlability indicators (+0.5 and +0.25)

### Performance (0-10)
- LCP scoring: ≤1.2s = 10, ≤2.5s = 8, ≤4s = 5, >4s = 0
- FID and CLS adjustments (±2 to ±5)

## Performance Characteristics

- **Single page audit**: ~2-5 seconds
- **Concurrent audits**: Supports thousands via distributed workers
- **Async processing**: Non-blocking analysis
- **Memory efficient**: Streaming analysis
- **Scalable**: Horizontal scaling via queue system

## Future Enhancements

1. **Real-time crawling**: Integrate with Cloudflare Workers for live crawling
2. **Historical tracking**: Multi-audit trend analysis
3. **AI model integration**: Advanced NLP and ML for better entity extraction
4. **Competitive analysis**: Benchmark against competitors
5. **Content gap analysis**: Identify missing topics vs competitors
6. **Backlink analysis**: Integration with backlink data sources
7. **Rank tracking**: Monitor keyword rankings over time
8. **Custom scoring**: Allow users to set custom score weights

## Monitoring & Observability

Structured logging for all pipeline stages:
- Audit start/completion
- Error tracking
- Performance metrics
- Queue status
- Worker health

Metrics tracked:
- Audit completion time
- Issues detected count
- Recommendation generation time
- Score distribution
- Error rates
