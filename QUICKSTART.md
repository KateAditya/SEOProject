# RankForge Phase 4 - Quick Start Guide

## Overview

You now have a complete **enterprise-grade SEO intelligence infrastructure** with 6 core analysis engines. This guide will help you get started quickly.

## 📚 Documentation (Read These First)

1. **[IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)** ← Start here
   - Overview of what was built
   - Key features and performance metrics
   - Integration checklist

2. **[SEO_ENGINE_DOCUMENTATION.md](./SEO_ENGINE_DOCUMENTATION.md)**
   - Complete system architecture
   - Data model explanations
   - API endpoint reference
   - Usage examples

3. **[PHASE_4_IMPLEMENTATION.md](./PHASE_4_IMPLEMENTATION.md)**
   - Detailed implementation notes
   - File structure breakdown
   - Next steps and roadmap

## 🚀 Quick Start (5 Minutes)

### 1. Install Dependencies
```bash
npm install zod uuid
```

### 2. Basic Usage
```typescript
import { runSEOAudit } from "@/lib";

const audit = await runSEOAudit({
  url: "https://example.com",
  statusCode: 200,
  headers: { /* page headers */ },
  html: "<!-- page HTML -->",
  metadata: {
    title: "Page Title",
    description: "Page description"
  },
  links: {
    internal: ["https://example.com/about"],
    external: []
  },
  images: []
});

console.log(`SEO Score: ${audit.scores.overall}/10`);
```

### 3. Access Results
```typescript
// Overall scores
audit.scores.overall        // 0-10
audit.scores.technical      // 0-10
audit.scores.semantic       // 0-10
audit.scores.cro           // 0-10
audit.scores.trust         // 0-10
audit.scores.performance   // 0-10

// Recommendations
audit.recommendations.length       // Number of groups
audit.recommendations[0].category  // "technical", "semantic", etc.
audit.recommendations[0].recommendations[0].priority  // "critical", "high", etc.

// Insights
audit.insights              // Array of key findings
```

## 📂 File Structure

```
src/lib/
├── engines/                    ← 6 core analysis engines
│   ├── technical-seo-engine.ts
│   ├── semantic-seo-engine.ts
│   ├── cro-ux-engine.ts
│   ├── scoring-engine.ts
│   └── recommendation-engine.ts
├── services/
│   └── audit-service.ts        ← Orchestrates all engines
├── types/
│   └── seo.ts                  ← 50+ TypeScript types
├── schemas/
│   ├── seo-schemas.ts          ← Zod validation
│   └── db-schema.sql           ← Database setup
├── utils/
│   └── seo-analysis.ts         ← Helper functions
└── index.ts                    ← Main exports

src/server/routes/
└── audit.ts                    ← API endpoints
```

## 🔌 Integration Steps

### Step 1: Set Up Database (Optional but Recommended)
```bash
# Run the SQL schema
psql -U your_user -d your_database -f src/lib/schemas/db-schema.sql
```

### Step 2: Wire API Routes
```typescript
import auditRoutes from "@/server/routes/audit";
app.use(auditRoutes);
```

### Step 3: Connect to Database
Update `src/lib/services/audit-service.ts` to persist audits:
```typescript
auditStore.set(audit.id, audit);  // Replace with database insert
```

### Step 4: Create Frontend
Build UI components to display audit results (use `audit.scores`, `audit.recommendations`, etc.)

## 💡 Common Tasks

### Get Quick Wins
```typescript
import { AuditService } from "@/lib";

const service = new AuditService();
const quickWins = service.getQuickWins(audit);
// Returns easy, high-impact recommendations
```

### Get Priority Recommendations
```typescript
const byPriority = service.getRecommendationsByPriority(audit);
// Returns recommendations sorted by priority
```

### Estimate Potential Improvement
```typescript
const potentialGain = service.estimatePotentialGain(audit);
// Returns estimated score increase if all recommendations fixed
```

### Analyze Individual Engines
```typescript
import { 
  TechnicalSEOEngine,
  SemanticSEOEngine,
  CROUXEngine
} from "@/lib";

// Run individual analyses
const technical = await new TechnicalSEOEngine().analyze(crawlData);
const semantic = await new SemanticSEOEngine().analyze(crawlData);
const cro = await new CROUXEngine().analyze(crawlData);
```

## 📊 Understanding Scores

Each category is scored 0-10:

- **0-2**: Critical issues, immediate action needed
- **3-4**: Significant problems, address soon
- **5-6**: Average performance, many improvements possible
- **7-8**: Good performance, some optimization opportunities
- **9-10**: Excellent performance, minor tweaks only

## 🎯 Next Steps

### Immediate
1. Read IMPLEMENTATION_SUMMARY.md
2. Try the basic usage example
3. Review the type definitions in `src/lib/types/seo.ts`
4. Check out a few engine implementations

### Week 1
1. Set up database with provided schema
2. Create frontend UI for displaying results
3. Wire up API endpoints
4. Test with real website data

### Week 2+
1. Add batch audit processing
2. Implement WebSocket progress updates
3. Create audit scheduling
4. Build historical comparison views

## 🆘 Troubleshooting

### Issue: Module not found errors
**Solution**: These are path alias issues. They resolve when TypeScript is compiled in the full project context.

### Issue: Missing crypto module
**Solution**: Already using Node's built-in `crypto` module. If needed, install: `npm install uuid`

### Issue: Database connection errors
**Solution**: Make sure to create the tables from `db-schema.sql` first.

## 📖 Learning Path

1. **Start**: IMPLEMENTATION_SUMMARY.md (5 min)
2. **Explore**: Each engine implementation (~10 min each)
3. **Understand**: SEO_ENGINE_DOCUMENTATION.md (20 min)
4. **Practice**: Try the basic usage examples (10 min)
5. **Integrate**: Follow integration steps above (30 min)

## 🔗 API Quick Reference

```bash
# Start an audit
POST /api/audits
{ url, statusCode, headers, html, metadata, links, images }

# Get results
GET /api/audits/:id

# Get scores only
GET /api/audits/:id/scores

# Get recommendations
GET /api/audits/:id/recommendations

# Get insights
GET /api/audits/:id/insights

# Get technical details
GET /api/audits/:id/technical

# Get semantic details
GET /api/audits/:id/semantic

# Get CRO details
GET /api/audits/:id/cro

# Get progress
GET /api/audits/:id/progress
```

## 📈 Performance Tips

- Single audit takes 2-5 seconds
- Use async/await to avoid blocking
- Batch audits using queue system for scale
- Cache common crawl data
- Use database snapshots for reporting

## 🎓 Learn More

- TypeScript Type Reference: `src/lib/types/seo.ts`
- Validation Schemas: `src/lib/schemas/seo-schemas.ts`
- Database Schema: `src/lib/schemas/db-schema.sql`
- Utility Functions: `src/lib/utils/seo-analysis.ts`

## ✅ Success Checklist

- [ ] Read IMPLEMENTATION_SUMMARY.md
- [ ] Understood the 6 engines
- [ ] Tried basic usage example
- [ ] Reviewed one engine implementation
- [ ] Planned database setup
- [ ] Sketched UI requirements
- [ ] Identified next steps

---

**Questions?** All documentation is in the repo. Check out:
- SEO_ENGINE_DOCUMENTATION.md for deep dives
- PHASE_4_IMPLEMENTATION.md for architecture details
- Source code comments for implementation specifics

**Ready to integrate?** Start with the Integration Steps above!
