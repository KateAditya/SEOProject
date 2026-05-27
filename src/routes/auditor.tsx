import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Globe, Play, Camera, GitCompare, Cpu, Layers, Code2,
  CheckCircle2, Loader2, ChevronRight, Sparkles, Download, ScanSearch,
  Gauge, Wand2, FileCode, FileSearch, Eye, Maximize2, Flame,
} from "lucide-react";
import { AppLayout, useActiveTab } from "@/components/layout/AppLayout";
import { WorkspaceShell, ToolbarButton, ToolbarDivider } from "@/components/layout/WorkspaceShell";
import { moduleSubmenus } from "@/lib/moduleSubmenus";
import { GlassCard, ScoreRing, SeverityBadge } from "@/components/ui-kit/primitives";
import { auditSteps, auditIssues } from "@/lib/mockData";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auditor")({
  head: () => ({ meta: [{ title: "URL Auditor — RankForge" }] }),
  component: Auditor,
});

const submenu = moduleSubmenus["/auditor"];

type Phase = "idle" | "running" | "done";

function Auditor() {
  const active = useActiveTab("/auditor");
  const [url] = useState("https://stripe.com/payments");
  const [phase, setPhase] = useState<Phase>("done");
  const [stepIdx, setStepIdx] = useState(auditSteps.length);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [annotations, setAnnotations] = useState(true);
  const [heatmap, setHeatmap] = useState(false);

  useEffect(() => {
    if (phase !== "running") return;
    if (stepIdx >= auditSteps.length) { setPhase("done"); return; }
    const t = setTimeout(() => setStepIdx((i) => i + 1), auditSteps[stepIdx].duration);
    return () => clearTimeout(t);
  }, [phase, stepIdx]);

  const run = () => { setStepIdx(0); setPhase("running"); };

  return (
    <AppLayout>
      <WorkspaceShell
        moduleName="URL Auditor"
        submenu={submenu}
        activeId={active}
        inspectorTitle="SEO Inspector"
        toolbarLeft={
          <>
            <div className="hidden lg:flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground bg-surface border border-border rounded-md px-2 py-1">
              <Globe className="size-3 text-primary" />
              <span className="truncate max-w-[220px]">{url}</span>
            </div>
            <ToolbarDivider />
            {active === "visual" && (
              <>
                <ToolbarButton icon={Eye} label="Annotations" active={annotations} onClick={() => setAnnotations(v => !v)} />
                <ToolbarButton icon={Flame} label="Heatmap" active={heatmap} onClick={() => setHeatmap(v => !v)} />
              </>
            )}
          </>
        }
        toolbarRight={
          <>
            <div className="hidden md:flex items-center bg-surface border border-border rounded-md p-0.5 text-[11px] font-mono">
              {(["desktop", "mobile"] as const).map(d => (
                <button key={d} onClick={() => setDevice(d)} className={cn(
                  "px-2 py-1 rounded capitalize",
                  device === d ? "bg-primary/15 text-primary" : "text-muted-foreground"
                )}>{d}</button>
              ))}
            </div>
            <ToolbarButton icon={Download} label="Export" />
            <button
              onClick={run}
              disabled={phase === "running"}
              className="h-8 px-3 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-[12px] font-medium glow-primary inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              {phase === "running" ? <Loader2 className="size-3.5 animate-spin" /> : <Play className="size-3" />}
              {phase === "running" ? "Auditing" : "Re-run"}
            </button>
          </>
        }
        inspector={<SeoInspector phase={phase} />}
      >
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8">
          {phase === "running" ? (
            <RunningPipeline url={url} stepIdx={stepIdx} />
          ) : (
            <>
              {active === "visual" && <VisualAuditPanel url={url} device={device} showAnnotations={annotations} showHeatmap={heatmap} />}
              {active === "score" && <ScorePanel />}
              {active === "recommendations" && <RecommendationsPanel />}
              {active === "technical" && <TechnicalPanel />}
              {active === "screenshot" && <ScreenshotPanel url={url} />}
              {active === "content" && <ContentIssuesPanel />}
              {active === "schema" && <SchemaPanel />}
              {active === "competitor" && <CompetitorPanel />}
            </>
          )}
        </div>
      </WorkspaceShell>
    </AppLayout>
  );
}

/* ---------- Inspector ---------- */
function SeoInspector({ phase }: { phase: Phase }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center">
        <ScoreRing score={phase === "done" ? 76 : 0} size={140} stroke={10} label="SEO Score" />
        <div className="mt-4 grid grid-cols-3 gap-2 w-full text-center">
          {[
            { l: "Technical", v: 84, c: "text-success" },
            { l: "Semantic", v: 71, c: "text-warning" },
            { l: "CRO", v: 68, c: "text-warning" },
          ].map(b => (
            <div key={b.l} className="p-2 rounded-md bg-surface border border-border">
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-mono">{b.l}</div>
              <div className={cn("text-sm font-mono mt-0.5", b.c)}>{b.v}</div>
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono">Priority issues</div>
          <span className="text-[10px] font-mono text-destructive">{auditIssues.filter(i => i.severity === "critical").length} critical</span>
        </div>
        <div className="space-y-2">
          {auditIssues.map(issue => (
            <div key={issue.id} className="p-3 rounded-md border bg-surface border-border hover:border-primary/40 transition cursor-pointer">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="size-5 grid place-items-center text-[10px] font-mono font-semibold rounded-full bg-surface-2 border border-border">{issue.id}</span>
                <SeverityBadge severity={issue.severity} />
              </div>
              <div className="text-[12px] font-medium leading-snug">{issue.title}</div>
              <div className="mt-1.5 flex items-center gap-1 text-[10px] text-accent">
                <Sparkles className="size-2.5" /> AI fix available <ChevronRight className="size-3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Pipeline ---------- */
function RunningPipeline({ url, stepIdx }: { url: string; stepIdx: number }) {
  return (
    <GlassCard className="p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="size-9 rounded-lg bg-primary/15 grid place-items-center">
          <Loader2 className="size-4 text-primary animate-spin" />
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono">AI Pipeline · 7 stages</div>
          <div className="text-base font-semibold mt-0.5">Auditing {url}</div>
        </div>
      </div>
      <div className="space-y-1">
        {auditSteps.map((s, i) => {
          const done = i < stepIdx;
          const active = i === stepIdx;
          return (
            <div key={s.label} className="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-surface/50 transition">
              <div className="size-5 grid place-items-center">
                {done ? <CheckCircle2 className="size-4 text-success" /> :
                  active ? <Loader2 className="size-3.5 text-primary animate-spin" /> :
                  <div className="size-1.5 rounded-full bg-border" />}
              </div>
              <span className={cn("text-[13px]", done ? "text-muted-foreground" : active ? "text-foreground font-medium" : "text-muted-foreground/60")}>{s.label}</span>
              {active && <span className="ml-auto text-[10px] font-mono text-primary">running…</span>}
              {done && <span className="ml-auto text-[10px] font-mono text-success">complete</span>}
            </div>
          );
        })}
      </div>
      <div className="mt-6 h-1 rounded-full bg-surface-2 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-primary to-accent"
          initial={{ width: 0 }}
          animate={{ width: `${(stepIdx / auditSteps.length) * 100}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>
    </GlassCard>
  );
}

/* ---------- Visual Audit (primary workspace) ---------- */
function VisualAuditPanel({
  url, device, showAnnotations, showHeatmap,
}: { url: string; device: "desktop" | "mobile"; showAnnotations: boolean; showHeatmap: boolean }) {
  const [activeIssue, setActiveIssue] = useState<number | null>(null);
  const isMobile = device === "mobile";

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono">Visual SEO intelligence</div>
        <h2 className="text-2xl font-semibold tracking-tight mt-1">Annotated page analysis</h2>
        <p className="text-[13px] text-muted-foreground mt-1.5 max-w-2xl">
          Vision-model annotations layered over a live capture of the target URL. Hover any marker for AI explanation.
        </p>
      </div>

      <GlassCard className="p-3 relative">
        <div className={cn(
          "relative rounded-lg overflow-hidden border border-border bg-gradient-to-br from-surface-2 via-surface to-background mx-auto transition-all",
          isMobile ? "aspect-[9/16] max-w-sm" : "aspect-[16/10]"
        )}>
          <div className="absolute inset-x-0 top-0 h-8 bg-surface-2 border-b border-border flex items-center px-3 gap-1.5">
            <span className="size-2 rounded-full bg-destructive/60" />
            <span className="size-2 rounded-full bg-warning/60" />
            <span className="size-2 rounded-full bg-success/60" />
            <span className="ml-3 text-[10px] font-mono text-muted-foreground truncate">{url}</span>
          </div>
          <div className="absolute inset-x-0 top-8 bottom-0 p-6 md:p-10">
            <div className="h-3 w-24 rounded bg-muted-foreground/30 mb-8" />
            <div className="h-8 w-2/3 rounded bg-foreground/80 mb-3" />
            <div className="h-3 w-1/2 rounded bg-muted-foreground/40 mb-2" />
            <div className="h-3 w-2/5 rounded bg-muted-foreground/30 mb-6" />
            <div className="flex gap-2 mb-10">
              <div className="h-8 w-28 rounded bg-primary/60" />
              <div className="h-8 w-24 rounded border border-border" />
            </div>
            <div className={cn("grid gap-4", isMobile ? "grid-cols-1" : "grid-cols-3")}>
              {[0, 1, 2].map(i => <div key={i} className="h-24 rounded-lg bg-surface-2 border border-border" />)}
            </div>
          </div>

          {showHeatmap && (
            <div className="absolute inset-0 pointer-events-none mix-blend-screen opacity-60"
              style={{ background: "radial-gradient(circle at 30% 25%, hsla(0,80%,55%,0.6), transparent 30%), radial-gradient(circle at 70% 60%, hsla(40,90%,55%,0.4), transparent 35%)" }} />
          )}

          {showAnnotations && auditIssues.map((issue, i) => (
            <motion.button
              key={issue.id}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.06, type: "spring", stiffness: 300 }}
              onMouseEnter={() => setActiveIssue(issue.id)}
              onMouseLeave={() => setActiveIssue(null)}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 size-6 rounded-full grid place-items-center text-[11px] font-mono font-semibold border-2 transition",
                issue.severity === "critical" && "bg-destructive/20 border-destructive text-destructive",
                issue.severity === "warning" && "bg-warning/20 border-warning text-warning",
                issue.severity === "info" && "bg-info/20 border-info text-info",
                activeIssue === issue.id && "scale-125 z-10"
              )}
              style={{ left: `${issue.x}%`, top: `${issue.y}%` }}
            >
              {issue.id}
            </motion.button>
          ))}

          <AnimatePresence>
            {activeIssue !== null && (() => {
              const issue = auditIssues.find(i => i.id === activeIssue)!;
              return (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute z-20 max-w-[280px] p-3 rounded-lg bg-popover border border-border shadow-2xl pointer-events-none"
                  style={{ left: `${issue.x}%`, top: `${issue.y + 4}%` }}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <SeverityBadge severity={issue.severity} />
                    <span className="text-[10px] font-mono text-muted-foreground">{issue.category}</span>
                  </div>
                  <div className="text-[12px] font-medium mb-1">{issue.title}</div>
                  <div className="text-[11px] text-muted-foreground leading-relaxed">{issue.description}</div>
                </motion.div>
              );
            })()}
          </AnimatePresence>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: "Heading hierarchy", val: "62%", tag: "Needs work" },
          { label: "CTA visibility", val: "78%", tag: "Good" },
          { label: "Spacing rhythm", val: "91%", tag: "Excellent" },
        ].map(m => (
          <GlassCard key={m.label} className="p-4">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-mono">{m.label}</div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-mono tabular-nums">{m.val}</span>
              <span className="text-[11px] text-muted-foreground">{m.tag}</span>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

/* ---------- Other panels ---------- */
function ScorePanel() {
  return (
    <div className="space-y-6">
      <PanelHeader eyebrow="Composite SEO scoring" title="SEO Score breakdown" desc="Weighted composite across technical, semantic, content, and CRO signals." />
      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6 items-start">
        <GlassCard className="p-8 grid place-items-center">
          <ScoreRing score={76} size={220} stroke={14} label="Overall" />
        </GlassCard>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { l: "Technical SEO", v: 84, d: "Crawlability, Core Web Vitals" },
            { l: "Semantic", v: 71, d: "Entities, topical depth" },
            { l: "Content", v: 79, d: "Readability, structure" },
            { l: "CRO", v: 68, d: "CTA hierarchy, trust" },
          ].map(b => (
            <GlassCard key={b.l} className="p-5">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-mono">{b.l}</div>
              <div className="text-3xl font-mono tabular-nums mt-2">{b.v}</div>
              <div className="text-[12px] text-muted-foreground mt-1">{b.d}</div>
              <div className="mt-3 h-1 rounded-full bg-surface-2 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: `${b.v}%` }} />
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}

function RecommendationsPanel() {
  return (
    <div className="space-y-6">
      <PanelHeader eyebrow="AI Recommendations" title="Prioritized fixes with projected lift" desc="Generated by RankForge GPT-5 across visual, semantic, and technical signals." />
      <div className="space-y-3">
        {[
          { title: "Promote primary entity into H1", impact: "+8", effort: "Low", tag: "Semantic" },
          { title: "Inject FAQPage schema (8 entries)", impact: "+6", effort: "Low", tag: "Schema" },
          { title: "Rework above-fold CTA contrast", impact: "+5", effort: "Med", tag: "CRO" },
          { title: "Preload AVIF hero image", impact: "+4", effort: "Low", tag: "Performance" },
        ].map((r, i) => (
          <motion.div key={r.title} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <GlassCard className="p-4 flex items-center gap-4">
              <div className="size-10 rounded-md bg-primary/15 grid place-items-center shrink-0">
                <Sparkles className="size-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-medium">{r.title}</div>
                <div className="text-[11px] font-mono text-muted-foreground mt-0.5">{r.tag} · Effort {r.effort}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-success font-mono text-lg">{r.impact}</div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">score lift</div>
              </div>
              <button className="h-8 px-3 rounded-md bg-primary/15 text-primary border border-primary/30 text-[12px] inline-flex items-center gap-1.5">
                Apply <ChevronRight className="size-3" />
              </button>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function TechnicalPanel() {
  return (
    <div className="space-y-6">
      <PanelHeader eyebrow="Technical SEO" title="Core Web Vitals + crawlability" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { l: "LCP", v: "1.8s", t: "Good", c: "text-success" },
          { l: "INP", v: "240ms", t: "Needs improvement", c: "text-warning" },
          { l: "CLS", v: "0.04", t: "Good", c: "text-success" },
        ].map(m => (
          <GlassCard key={m.l} className="p-5">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-mono">{m.l}</div>
            <div className="text-3xl font-mono tabular-nums mt-2">{m.v}</div>
            <div className={cn("text-[12px] mt-1", m.c)}>{m.t}</div>
          </GlassCard>
        ))}
      </div>
      <GlassCard className="p-5">
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono mb-3">Crawlability</div>
        <ul className="space-y-2 text-[13px]">
          {["robots.txt valid", "sitemap.xml present, 142 URLs", "Canonical tags on 98% of pages", "12 pages return 404"].map(t => (
            <li key={t} className="flex items-center gap-2"><CheckCircle2 className="size-3.5 text-success" /> {t}</li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}

function ScreenshotPanel({ url }: { url: string }) {
  return (
    <div className="space-y-6">
      <PanelHeader eyebrow="Screenshot Analysis" title="Multi-viewport capture diff" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {["Desktop 1440", "Mobile 390"].map((vp, i) => (
          <GlassCard key={vp} className="p-3">
            <div className="text-[11px] font-mono text-muted-foreground mb-2 flex items-center gap-2">
              <Camera className="size-3 text-primary" /> {vp} · {url}
            </div>
            <div className={cn("relative rounded-lg overflow-hidden border border-border bg-surface-2", i === 0 ? "aspect-video" : "aspect-[9/16] max-w-[220px] mx-auto")} >
              <div className="absolute inset-4 space-y-3">
                <div className="h-2 w-20 bg-muted-foreground/30 rounded" />
                <div className="h-6 w-3/4 bg-foreground/70 rounded" />
                <div className="h-2 w-2/3 bg-muted-foreground/40 rounded" />
                <div className="h-8 w-24 bg-primary/60 rounded mt-4" />
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

function ContentIssuesPanel() {
  return (
    <div className="space-y-6">
      <PanelHeader eyebrow="Content Issues" title="Copy + structure findings" />
      <div className="space-y-2">
        {[
          { sev: "critical" as const, t: "Missing meta description on 4 pages" },
          { sev: "warning" as const, t: "H1 missing primary keyword" },
          { sev: "warning" as const, t: "Thin content detected on /pricing (320 words)" },
          { sev: "info" as const, t: "Suggest adding internal links to /docs" },
        ].map(i => (
          <GlassCard key={i.t} className="p-3 flex items-center gap-3">
            <SeverityBadge severity={i.sev} />
            <span className="text-[13px] flex-1">{i.t}</span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

function SchemaPanel() {
  return (
    <div className="space-y-6">
      <PanelHeader eyebrow="Schema Analysis" title="Structured data coverage" />
      <GlassCard className="p-5 font-mono text-[12px] leading-relaxed text-foreground/85 whitespace-pre overflow-x-auto">
{`{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "AI Payments Platform",
  "brand": { "@type": "Brand", "name": "Stripe" },
  "offers": { "@type": "Offer", "priceCurrency": "USD" }
}`}
      </GlassCard>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {["Product", "Organization", "BreadcrumbList", "FAQPage"].map((s, i) => (
          <GlassCard key={s} className="p-4">
            <div className="flex items-center gap-2">
              {i < 3 ? <CheckCircle2 className="size-3.5 text-success" /> : <span className="size-3.5 rounded-full border border-warning" />}
              <span className="text-[12px] font-medium">{s}</span>
            </div>
            <div className="text-[10px] font-mono text-muted-foreground mt-1">{i < 3 ? "Valid" : "Missing"}</div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

function CompetitorPanel() {
  return (
    <div className="space-y-6">
      <PanelHeader eyebrow="Competitor Comparison" title="SEO delta vs top 3 competitors" />
      <GlassCard className="p-5">
        <div className="space-y-3">
          {[
            { d: "stripe.com", s: 76, you: true },
            { d: "adyen.com", s: 82 },
            { d: "checkout.com", s: 74 },
            { d: "braintreepayments.com", s: 69 },
          ].map(c => (
            <div key={c.d} className="flex items-center gap-4">
              <span className={cn("w-48 truncate text-[13px]", c.you && "text-primary font-medium")}>{c.d}{c.you && " (you)"}</span>
              <div className="flex-1 h-2 rounded-full bg-surface-2 overflow-hidden">
                <div className={cn("h-full", c.you ? "bg-primary" : "bg-accent/60")} style={{ width: `${c.s}%` }} />
              </div>
              <span className="font-mono text-[13px] w-10 text-right tabular-nums">{c.s}</span>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

function PanelHeader({ eyebrow, title, desc }: { eyebrow: string; title: string; desc?: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono">{eyebrow}</div>
      <h2 className="text-2xl font-semibold tracking-tight mt-1">{title}</h2>
      {desc && <p className="text-[13px] text-muted-foreground mt-1.5 max-w-2xl">{desc}</p>}
    </div>
  );
}
