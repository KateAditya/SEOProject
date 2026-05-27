export type SeverityT = "critical" | "warning" | "info" | "success";

export interface AuditT {
  id: string;
  url: string;
  domain: string;
  score: number;
  status: "completed" | "running" | "failed";
  createdAt: string;
  issues: number;
  category: "Technical" | "Content" | "Semantic" | "CRO";
}

export const audits: AuditT[] = [
  { id: "aud_01", url: "https://stripe.com/payments", domain: "stripe.com", score: 92, status: "completed", createdAt: "2h ago", issues: 4, category: "Technical" },
  { id: "aud_02", url: "https://linear.app", domain: "linear.app", score: 88, status: "completed", createdAt: "5h ago", issues: 7, category: "Content" },
  { id: "aud_03", url: "https://vercel.com/ai", domain: "vercel.com", score: 76, status: "completed", createdAt: "1d ago", issues: 12, category: "Semantic" },
  { id: "aud_04", url: "https://notion.so/product", domain: "notion.so", score: 81, status: "completed", createdAt: "1d ago", issues: 9, category: "CRO" },
  { id: "aud_05", url: "https://framer.com", domain: "framer.com", score: 94, status: "completed", createdAt: "2d ago", issues: 3, category: "Technical" },
  { id: "aud_06", url: "https://figma.com/design", domain: "figma.com", score: 69, status: "running", createdAt: "now", issues: 0, category: "Content" },
  { id: "aud_07", url: "https://supabase.com", domain: "supabase.com", score: 86, status: "completed", createdAt: "3d ago", issues: 6, category: "Technical" },
];

export const kpis = {
  totalAudits: 1284,
  avgScore: 83,
  contentPieces: 472,
  criticalIssues: 23,
};

export const trendData = Array.from({ length: 30 }, (_, i) => ({
  day: `D${i + 1}`,
  score: 60 + Math.round(Math.sin(i / 3) * 8 + i * 0.7 + Math.random() * 4),
  audits: Math.round(20 + Math.sin(i / 4) * 8 + Math.random() * 6),
}));

export const healthData = [
  { name: "Healthy", value: 64, color: "var(--success)" },
  { name: "Warnings", value: 24, color: "var(--warning)" },
  { name: "Critical", value: 12, color: "var(--destructive)" },
];

export const aiModels = [
  { name: "RankForge GPT-5", status: "operational", latency: 412, requests: "12.4k" },
  { name: "Claude Sonnet 4.5", status: "operational", latency: 388, requests: "8.7k" },
  { name: "Vision Audit v2", status: "degraded", latency: 1240, requests: "2.1k" },
  { name: "Semantic Embed", status: "operational", latency: 92, requests: "44.2k" },
];

export interface IssueT {
  id: number;
  title: string;
  severity: SeverityT;
  category: string;
  description: string;
  fix: string;
  x: number; // percentage on screenshot
  y: number;
}

export const auditIssues: IssueT[] = [
  { id: 1, title: "H1 lacks primary keyword", severity: "critical", category: "Semantic SEO", description: "The hero H1 'Welcome to our site' does not contain the target keyword 'AI payments platform'.", fix: "Rewrite H1 to 'AI Payments Platform for Modern Teams' to align with semantic intent.", x: 26, y: 18 },
  { id: 2, title: "CTA above the fold is weak", severity: "warning", category: "CRO", description: "Primary CTA uses generic copy 'Learn more' and lacks visual contrast against the hero background.", fix: "Change copy to 'Start free — 14 days' and increase contrast ratio to 8.2:1.", x: 32, y: 42 },
  { id: 3, title: "LCP element not preloaded", severity: "critical", category: "Technical SEO", description: "Hero image (612KB) is the LCP element but is not preloaded, causing 2.8s LCP on mobile.", fix: "Add <link rel='preload' as='image'> and serve AVIF at 1.5x DPR.", x: 68, y: 30 },
  { id: 4, title: "Heading hierarchy skips H2", severity: "warning", category: "Semantic SEO", description: "Page jumps from H1 directly to H3, breaking outline crawlability.", fix: "Insert section H2s before each feature group.", x: 18, y: 68 },
  { id: 5, title: "Trust signals missing near CTA", severity: "info", category: "CRO", description: "Social proof and security badges are placed in footer, far from primary conversion point.", fix: "Move logo strip + 'SOC 2 compliant' badge below hero CTA.", x: 50, y: 56 },
  { id: 6, title: "FAQ schema not implemented", severity: "warning", category: "Technical SEO", description: "Page contains 8 Q&A blocks without FAQPage structured data, missing SERP rich result opportunity.", fix: "Inject FAQPage JSON-LD via head injection.", x: 72, y: 82 },
];

export const auditSteps = [
  { label: "Initializing crawl", duration: 600 },
  { label: "Capturing screenshots (4 viewports)", duration: 900 },
  { label: "Running technical SEO checks", duration: 1100 },
  { label: "Running semantic SEO analysis", duration: 1000 },
  { label: "Analyzing layout visually", duration: 1300 },
  { label: "Detecting CRO opportunities", duration: 900 },
  { label: "Generating AI recommendations", duration: 1100 },
];

export const keywordClusters = [
  { cluster: "AI SEO Tools", volume: 48500, kd: 62, intent: "Commercial", keywords: 142, color: "var(--primary)" },
  { cluster: "Semantic Search Optimization", volume: 22300, kd: 48, intent: "Informational", keywords: 86, color: "var(--accent)" },
  { cluster: "Core Web Vitals", volume: 64100, kd: 71, intent: "Informational", keywords: 203, color: "var(--warning)" },
  { cluster: "Content Brief Generators", volume: 18700, kd: 39, intent: "Commercial", keywords: 64, color: "var(--info)" },
  { cluster: "Technical SEO Audit", volume: 36900, kd: 58, intent: "Transactional", keywords: 118, color: "var(--success)" },
  { cluster: "CRO Heatmap AI", volume: 9200, kd: 31, intent: "Commercial", keywords: 42, color: "var(--destructive)" },
];

export const competitors = [
  { name: "ahrefs.com", da: 92, traffic: "8.4M", keywords: 412000, overlap: 38, gap: 1240 },
  { name: "semrush.com", da: 91, traffic: "12.1M", keywords: 528000, overlap: 41, gap: 1820 },
  { name: "surferseo.com", da: 71, traffic: "880K", keywords: 42000, overlap: 62, gap: 320 },
  { name: "clearscope.io", da: 64, traffic: "210K", keywords: 18000, overlap: 71, gap: 142 },
];

export const technicalIssues = [
  { title: "Largest Contentful Paint > 2.5s", severity: "critical" as SeverityT, count: 12, category: "Core Web Vitals" },
  { title: "Missing canonical tags", severity: "warning" as SeverityT, count: 8, category: "Indexing" },
  { title: "Broken internal links", severity: "warning" as SeverityT, count: 24, category: "Crawlability" },
  { title: "Invalid schema markup", severity: "critical" as SeverityT, count: 5, category: "Schema" },
  { title: "Images missing alt text", severity: "info" as SeverityT, count: 47, category: "Accessibility" },
  { title: "Duplicate meta descriptions", severity: "warning" as SeverityT, count: 16, category: "Indexing" },
];

export const reports = [
  { id: "rep_01", name: "Stripe Q4 SEO Audit", client: "Stripe Inc.", date: "Nov 12, 2025", pages: 24, score: 92 },
  { id: "rep_02", name: "Linear Content Strategy", client: "Linear", date: "Nov 8, 2025", pages: 18, score: 88 },
  { id: "rep_03", name: "Vercel Technical Deep Dive", client: "Vercel", date: "Nov 4, 2025", pages: 42, score: 76 },
  { id: "rep_04", name: "Notion Restructure Plan", client: "Notion Labs", date: "Oct 28, 2025", pages: 31, score: 81 },
];

export const aiRecommendations = [
  { title: "Restructure pricing page hierarchy", impact: "+12 SEO", confidence: 94, time: "2h ago" },
  { title: "Add FAQ schema to product pages", impact: "+8 SEO", confidence: 89, time: "4h ago" },
  { title: "Compress 23 hero images to AVIF", impact: "+0.8s LCP", confidence: 97, time: "6h ago" },
  { title: "Cluster long-tail keywords for /blog", impact: "+34% reach", confidence: 82, time: "1d ago" },
];

export const generatedContentSample = `# AI Payments Platform for Modern Teams

In 2026, the way teams move money has fundamentally shifted. Traditional payment rails — slow, opaque, and bound by batch settlement — no longer match the pace of AI-native operations.

## Why semantic payment routing matters

Search engines have evolved beyond keyword matching. They now evaluate **entity relationships**, contextual depth, and topical authority. The same is true for payment infrastructure: the most resilient platforms route transactions based on intent, not just destination.

### Three pillars of an AI-first stack
- **Intent classification** at the edge
- **Vector-based fraud signals** computed in <40ms
- **Adaptive retry logic** powered by reinforcement learning

> Companies using semantic routing report 23% lower decline rates and a measurable lift in approval velocity.

## What this means for your team

If you ship product, you need infrastructure that thinks. RankForge integrates directly with your stack, surfacing the technical and semantic gaps that hurt both rankings *and* revenue.`;
