import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppLayout, useActiveTab } from "@/components/layout/AppLayout";
import { WorkspaceShell, ToolbarButton } from "@/components/layout/WorkspaceShell";
import { moduleSubmenus } from "@/lib/moduleSubmenus";
import { GlassCard } from "@/components/ui-kit/primitives";
import {
  Plus, Minus, Sparkles, Copy, Check, ArrowRight, GitCompare, Code2, Gauge,
  MousePointerClick, Brain, Smartphone, FileCode2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/restructure")({
  head: () => ({ meta: [{ title: "Page Restructurer — RankForge" }] }),
  component: Restructure,
});

const submenu = moduleSubmenus["/restructure"];

const beforeAfter = [
  { type: "remove", text: "<h1>Welcome to our website</h1>" },
  { type: "add", text: "<h1>AI Payments Platform for Modern Teams</h1>" },
  { type: "context", text: "<p class='lead'>Built for AI-native operations.</p>" },
  { type: "remove", text: "<button class='btn'>Learn more</button>" },
  { type: "add", text: "<a class='cta-primary' href='/start'>Start free — 14 days</a>" },
  { type: "add", text: "<div class='trust-bar'><LogoCloud /></div>" },
  { type: "context", text: "<section id='features' class='grid grid-cols-3'>" },
  { type: "remove", text: "<h3>Our features</h3>" },
  { type: "add", text: "<h2>How RankForge thinks about payments</h2>" },
  { type: "context", text: "</section>" },
];

const productionPrompt = `# RankForge Restructure Brief — stripe.com/payments

## Layout
- Promote hero to single-column with max-width 1180px and 96px vertical rhythm.
- Replace 3-column feature grid below fold with alternating zig-zag rows for narrative density.
- Move trust-bar (logos + SOC2 badge) directly beneath the primary CTA — contrast ratio >= 8:1.

## Typography
- Display: Inter Tight, -0.035em tracking, weight 600, 56->72px responsive.
- Body: Inter, 17px, 1.65 line-height, color-foreground/85.

## Spacing
- Establish a 4 / 8 / 16 / 24 / 48 / 96 spacing scale; rewrite all padding to snap to scale.

## SEO hierarchy
- Single H1 containing primary entity ("AI Payments Platform").
- Insert H2 before each feature group; never skip H2 -> H3.
- Add FAQPage JSON-LD with 8 entries.

## CTA + CRO
- Primary: "Start free - 14 days". Secondary: "Talk to sales".
- Micro-trust line beneath CTA: "No credit card . SOC 2 Type II".

## Mobile + responsive
- Collapse zig-zag rows into stacked cards at <768px.
- Sticky bottom CTA on mobile after 40% scroll.`;

function Restructure() {
  const active = useActiveTab("/restructure");
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(productionPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AppLayout>
      <WorkspaceShell
        moduleName="Page Restructurer"
        submenu={submenu}
        activeId={active}
        inspectorTitle="Lift Analysis"
        toolbarLeft={
          <div className="hidden lg:flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground bg-surface border border-border rounded-md px-2 py-1">
            <Code2 className="size-3 text-primary" />
            stripe.com/payments
          </div>
        }
        toolbarRight={
          <>
            <ToolbarButton label="Reject all" />
            <button className="h-8 px-3 rounded-md bg-success/15 text-success border border-success/30 text-[12px] inline-flex items-center gap-1.5">
              <Check className="size-3" /> Accept all
            </button>
          </>
        }
        inspector={<LiftInspector />}
      >
        <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-8">
          {active === "diff" && <DiffPanel />}
          {active === "before-after" && <BeforeAfterPanel />}
          {active === "seo" && <SeoImprovementsPanel />}
          {active === "cta" && <CtaPanel />}
          {active === "semantic" && <SemanticPanel />}
          {active === "mobile" && <MobilePanel />}
          {active === "prompt" && <PromptPanel copy={copy} copied={copied} />}
        </div>
      </WorkspaceShell>
    </AppLayout>
  );
}

function LiftInspector() {
  return (
    <div className="space-y-4">
      <GlassCard className="p-5 text-center">
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono">SEO Score lift</div>
        <div className="mt-2 flex items-center justify-center gap-2">
          <span className="text-2xl font-mono tabular-nums text-muted-foreground line-through">76</span>
          <ArrowRight className="size-4 text-accent" />
          <span className="text-3xl font-mono tabular-nums text-success">91</span>
        </div>
        <div className="text-[11px] font-mono text-accent mt-1">+15 projected</div>
      </GlassCard>
      <GlassCard className="p-5">
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono mb-3">AI Insights</div>
        <ul className="space-y-2 text-[12px]">
          {[
            "Hero H1 now contains primary entity",
            "Trust signals moved above the fold",
            "Semantic hierarchy now H1->H2->H3 compliant",
            "CTA copy aligned to transactional intent",
            "FAQPage schema injected (8 entries)",
          ].map(t => (
            <li key={t} className="flex gap-2"><Sparkles className="size-3 text-primary shrink-0 mt-0.5" /> <span className="text-muted-foreground">{t}</span></li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}

function PanelHeader({ eyebrow, title, desc }: { eyebrow: string; title: string; desc?: string }) {
  return (
    <div className="mb-6">
      <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono">{eyebrow}</div>
      <h2 className="text-2xl font-semibold tracking-tight mt-1">{title}</h2>
      {desc && <p className="text-[13px] text-muted-foreground mt-1.5 max-w-2xl">{desc}</p>}
    </div>
  );
}

function DiffPanel() {
  return (
    <div>
      <PanelHeader eyebrow="AI Diff Viewer" title="GitHub-style structural diff" desc="Accept or reject AI-generated structural improvements line by line." />
      <GlassCard className="p-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-surface-2/50">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono text-muted-foreground">stripe.com/payments</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-destructive/15 text-destructive border border-destructive/30">-3</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-success/15 text-success border border-success/30">+4</span>
          </div>
        </div>
        <div className="font-mono text-[12px] overflow-x-auto">
          {beforeAfter.map((row, i) => (
            <div key={i} className={cn("flex gap-3 px-5 py-1.5 border-l-2 min-w-max",
              row.type === "add" ? "bg-success/5 border-success" :
              row.type === "remove" ? "bg-destructive/5 border-destructive" :
              "border-transparent text-muted-foreground"
            )}>
              <span className="w-4 text-center shrink-0">{row.type === "add" ? <Plus className="size-3 text-success inline" /> : row.type === "remove" ? <Minus className="size-3 text-destructive inline" /> : " "}</span>
              <span className="w-8 text-muted-foreground/60 tabular-nums">{i + 142}</span>
              <code className={row.type === "add" ? "text-success" : row.type === "remove" ? "text-destructive line-through opacity-80" : ""}>{row.text}</code>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

function BeforeAfterPanel() {
  return (
    <div>
      <PanelHeader eyebrow="Before vs After" title="Side-by-side visual comparison" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[{ label: "Before", tag: "76", color: "text-muted-foreground" }, { label: "After", tag: "91", color: "text-success" }].map(p => (
          <GlassCard key={p.label} className="p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] uppercase tracking-wider font-mono text-muted-foreground">{p.label}</span>
              <span className={cn("font-mono text-lg tabular-nums", p.color)}>{p.tag}</span>
            </div>
            <div className="aspect-[4/3] rounded-lg border border-border bg-surface-2 p-6 space-y-3">
              <div className="h-2 w-20 bg-muted-foreground/30 rounded" />
              <div className="h-6 w-3/4 bg-foreground/70 rounded" />
              <div className="h-2 w-2/3 bg-muted-foreground/40 rounded" />
              <div className="h-8 w-24 bg-primary/60 rounded mt-4" />
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

function SeoImprovementsPanel() {
  return (
    <div>
      <PanelHeader eyebrow="SEO Improvements" title="Structural fixes by impact" />
      <div className="space-y-2">
        {[
          { t: "Single H1 with primary entity", impact: "+8" },
          { t: "FAQPage JSON-LD injected", impact: "+6" },
          { t: "Canonical + OG image normalized", impact: "+3" },
          { t: "Internal-link cluster created", impact: "+4" },
        ].map((r, i) => (
          <motion.div key={r.t} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <GlassCard className="p-4 flex items-center gap-4">
              <Sparkles className="size-4 text-primary" />
              <span className="flex-1 text-[13px]">{r.t}</span>
              <span className="text-success font-mono">{r.impact}</span>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function CtaPanel() {
  return (
    <div>
      <PanelHeader eyebrow="CTA Optimization" title="Above-fold conversion adjustments" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GlassCard className="p-5">
          <div className="text-[11px] font-mono text-muted-foreground mb-3">Before</div>
          <button className="px-4 py-2 rounded border border-border text-[13px]">Learn more</button>
        </GlassCard>
        <GlassCard className="p-5">
          <div className="text-[11px] font-mono text-muted-foreground mb-3">After</div>
          <button className="px-4 py-2 rounded bg-primary text-primary-foreground text-[13px] glow-primary">Start free - 14 days</button>
          <div className="text-[11px] text-muted-foreground mt-2">No credit card . SOC 2 Type II</div>
        </GlassCard>
      </div>
    </div>
  );
}

function SemanticPanel() {
  return (
    <div>
      <PanelHeader eyebrow="Semantic SEO" title="Entity cluster coverage" />
      <div className="flex flex-wrap gap-2">
        {["payment routing", "fraud signals", "semantic intent", "settlement velocity", "tokenization", "PCI compliance"].map(e => (
          <span key={e} className="px-3 py-1.5 rounded-full text-[12px] bg-primary/10 text-primary border border-primary/30">{e}</span>
        ))}
      </div>
    </div>
  );
}

function MobilePanel() {
  return (
    <div>
      <PanelHeader eyebrow="Mobile Optimization" title="Responsive rewrites" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GlassCard className="p-4">
          <div className="aspect-[9/16] max-w-[200px] mx-auto rounded-lg border border-border bg-surface-2 p-3 space-y-2">
            <div className="h-2 w-10 bg-muted-foreground/30 rounded" />
            <div className="h-5 w-full bg-foreground/70 rounded" />
            <div className="h-2 w-2/3 bg-muted-foreground/40 rounded" />
            <div className="h-6 w-20 bg-primary/60 rounded mt-3" />
          </div>
        </GlassCard>
        <GlassCard className="p-5">
          <ul className="space-y-2 text-[13px]">
            {["Zig-zag rows collapse to stacked cards", "Sticky CTA appears after 40% scroll", "Hero AVIF preloaded at 1.5x DPR"].map(t => (
              <li key={t} className="flex gap-2"><Check className="size-3.5 text-success mt-0.5" /> {t}</li>
            ))}
          </ul>
        </GlassCard>
      </div>
    </div>
  );
}

function PromptPanel({ copy, copied }: { copy: () => void; copied: boolean }) {
  return (
    <div>
      <PanelHeader eyebrow="Generated Prompt" title="Production AI restructuring brief" />
      <GlassCard className="p-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-surface-2/50">
          <span className="text-[11px] font-mono text-muted-foreground">restructure-brief.md</span>
          <button onClick={copy} className="text-[12px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-primary/15 text-primary border border-primary/30">
            {copied ? <><Check className="size-3" /> Copied</> : <><Copy className="size-3" /> Copy</>}
          </button>
        </div>
        <pre className="px-5 py-4 text-[12px] leading-relaxed font-mono text-foreground/85 whitespace-pre-wrap overflow-x-auto">{productionPrompt}</pre>
      </GlassCard>
    </div>
  );
}

// Avoid TS unused warning for AnimatePresence import-of-convenience
void AnimatePresence;
