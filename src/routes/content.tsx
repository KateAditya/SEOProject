import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { AppLayout, useActiveTab } from "@/components/layout/AppLayout";
import { WorkspaceShell, ToolbarButton, ToolbarDivider } from "@/components/layout/WorkspaceShell";
import { moduleSubmenus } from "@/lib/moduleSubmenus";
import { GlassCard, ScoreRing } from "@/components/ui-kit/primitives";
import { generatedContentSample } from "@/lib/mockData";
import {
  Sparkles, Wand2, Loader2, Type, Brain, Hash, FileSearch, RefreshCcw,
  ListTree, Gauge, Link2, Code2, BookOpen, PenSquare,
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/content")({
  head: () => ({ meta: [{ title: "Content Engine — RankForge" }] }),
  component: Content,
});

const submenu = moduleSubmenus["/content"];

function Content() {
  const active = useActiveTab("/content");
  const [streaming, setStreaming] = useState(false);
  const [text, setText] = useState(generatedContentSample);

  const generate = () => {
    setStreaming(true);
    setText("");
    let i = 0;
    const id = setInterval(() => {
      i += 8;
      if (i >= generatedContentSample.length) { clearInterval(id); setStreaming(false); setText(generatedContentSample); return; }
      setText(generatedContentSample.slice(0, i));
    }, 18);
  };

  return (
    <AppLayout>
      <WorkspaceShell
        moduleName="Content Engine"
        submenu={submenu}
        activeId={active}
        inspectorTitle="Content Intel"
        toolbarLeft={
          <>
            <div className="hidden lg:flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground bg-surface border border-border rounded-md px-2 py-1">
              <Hash className="size-3 text-primary" />
              AI payments platform
            </div>
            <ToolbarDivider />
            {active === "writer" && (
              <div className="flex items-center gap-1 text-[12px] text-muted-foreground">
                <button className="px-1.5 py-0.5 rounded hover:bg-surface font-mono">B</button>
                <button className="px-1.5 py-0.5 rounded hover:bg-surface font-mono italic">I</button>
                <button className="px-1.5 py-0.5 rounded hover:bg-surface">H1</button>
                <button className="px-1.5 py-0.5 rounded hover:bg-surface">H2</button>
              </div>
            )}
          </>
        }
        toolbarRight={
          <>
            <ToolbarButton icon={RefreshCcw} label="Regenerate" onClick={generate} />
            <button
              onClick={generate}
              disabled={streaming}
              className="h-8 px-3 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-[12px] font-medium glow-primary inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              {streaming ? <Loader2 className="size-3.5 animate-spin" /> : <Wand2 className="size-3" />}
              {streaming ? "Generating" : "Generate"}
            </button>
          </>
        }
        inspector={<ContentInspector />}
      >
        <div className="h-full">
          {active === "writer" && <WriterPanel text={text} streaming={streaming} />}
          {active === "seo" && <SeoOptimizationPanel />}
          {active === "outline" && <OutlinePanel />}
          {active === "entities" && <EntitiesPanel />}
          {active === "readability" && <ReadabilityPanel />}
          {active === "internal" && <InternalLinkingPanel />}
          {active === "schema" && <SchemaPanel />}
        </div>
      </WorkspaceShell>
    </AppLayout>
  );
}

function ContentInspector() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center">
        <ScoreRing score={87} size={140} label="Content Score" />
      </div>
      <div className="space-y-2.5">
        {[
          { icon: Hash, label: "Keyword density", val: "2.4%", note: "Optimal" },
          { icon: Brain, label: "Readability", val: "72", note: "Grade 8" },
          { icon: Type, label: "Word count", val: "1,842", note: "Target met" },
          { icon: FileSearch, label: "Semantic entities", val: "24", note: "+6 vs avg" },
        ].map(m => (
          <div key={m.label} className="flex items-center gap-3 p-3 rounded-md bg-surface border border-border">
            <m.icon className="size-4 text-primary shrink-0" />
            <div className="flex-1">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">{m.label}</div>
              <div className="text-[13px] font-medium mt-0.5">{m.val} <span className="text-[11px] text-muted-foreground font-normal">· {m.note}</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WriterPanel({ text, streaming }: { text: string; streaming: boolean }) {
  return (
    <article className="max-w-3xl mx-auto px-6 md:px-10 py-10 markdown-body">
      <ReactMarkdown>{text}</ReactMarkdown>
      {streaming && <motion.span className="inline-block w-1.5 h-5 bg-primary align-middle ml-0.5" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />}
    </article>
  );
}

function SeoOptimizationPanel() {
  return (
    <div className="max-w-4xl mx-auto px-6 md:px-10 py-10 space-y-6">
      <SectionHeader eyebrow="SEO Optimization" title="Live scoring across 14 ranking signals" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          { l: "Title tag", v: 92 }, { l: "Meta description", v: 78 },
          { l: "Header structure", v: 84 }, { l: "Keyword placement", v: 88 },
          { l: "Internal links", v: 64 }, { l: "Image alt text", v: 71 },
        ].map(s => (
          <GlassCard key={s.l} className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-[12px]">{s.l}</span>
              <span className="font-mono text-[13px] tabular-nums">{s.v}</span>
            </div>
            <div className="mt-2 h-1 rounded-full bg-surface-2 overflow-hidden">
              <div className={cn("h-full", s.v >= 80 ? "bg-success" : s.v >= 70 ? "bg-warning" : "bg-destructive")} style={{ width: `${s.v}%` }} />
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

function OutlinePanel() {
  return (
    <div className="max-w-3xl mx-auto px-6 md:px-10 py-10 space-y-6">
      <SectionHeader eyebrow="Outline Builder" title="AI-suggested heading hierarchy" />
      <GlassCard className="p-5">
        <div className="space-y-2 text-[13px]">
          {[
            { l: 1, t: "AI Payments Platform for Modern Teams" },
            { l: 2, t: "Why semantic payment routing matters" },
            { l: 3, t: "Three pillars of an AI-first stack" },
            { l: 3, t: "Latency-tolerant routing decisions" },
            { l: 2, t: "What this means for your team" },
            { l: 2, t: "Getting started in 5 minutes" },
          ].map((h, i) => (
            <div key={i} className="flex items-center gap-3 py-1.5 border-b border-border/40 last:border-0" style={{ paddingLeft: (h.l - 1) * 16 }}>
              <span className="text-[10px] font-mono text-primary w-6">H{h.l}</span>
              <span className="text-foreground/90">{h.t}</span>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

function EntitiesPanel() {
  const entities = ["Payment routing", "Fraud signals", "Semantic intent", "Settlement velocity", "PCI compliance", "Tokenization", "3DS2", "Webhooks", "Idempotency", "Stripe Radar"];
  return (
    <div className="max-w-3xl mx-auto px-6 md:px-10 py-10 space-y-6">
      <SectionHeader eyebrow="Semantic Entities" title="Topic entities detected by NER" />
      <div className="flex flex-wrap gap-2">
        {entities.map((e, i) => (
          <span key={e} className={cn("px-3 py-1.5 rounded-full text-[12px] border", i < 6 ? "bg-primary/10 text-primary border-primary/30" : "bg-surface text-muted-foreground border-border")}>
            {e}
          </span>
        ))}
      </div>
    </div>
  );
}

function ReadabilityPanel() {
  return (
    <div className="max-w-3xl mx-auto px-6 md:px-10 py-10 space-y-6">
      <SectionHeader eyebrow="Readability" title="Flesch-Kincaid + sentence diagnostics" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[{ l: "Reading grade", v: "8" }, { l: "Avg sentence", v: "14 words" }, { l: "Passive voice", v: "6%" }].map(m => (
          <GlassCard key={m.l} className="p-4">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-mono">{m.l}</div>
            <div className="text-2xl font-mono tabular-nums mt-1">{m.v}</div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

function InternalLinkingPanel() {
  return (
    <div className="max-w-3xl mx-auto px-6 md:px-10 py-10 space-y-6">
      <SectionHeader eyebrow="Internal Linking" title="Suggested anchor placements" />
      <div className="space-y-2">
        {[
          { anchor: "payment routing", target: "/docs/routing" },
          { anchor: "fraud signals", target: "/products/radar" },
          { anchor: "customer story", target: "/customers/notion" },
        ].map(l => (
          <GlassCard key={l.target} className="p-3 flex items-center gap-3">
            <Link2 className="size-4 text-primary" />
            <span className="text-[13px] flex-1">"{l.anchor}" → <span className="font-mono text-muted-foreground">{l.target}</span></span>
            <button className="text-[11px] px-2 py-1 rounded bg-primary/15 text-primary border border-primary/30">Insert</button>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

function SchemaPanel() {
  return (
    <div className="max-w-3xl mx-auto px-6 md:px-10 py-10 space-y-6">
      <SectionHeader eyebrow="Schema Generator" title="JSON-LD ready to paste" />
      <GlassCard className="p-5 font-mono text-[12px] whitespace-pre overflow-x-auto text-foreground/85">
{`{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "AI Payments Platform for Modern Teams",
  "author": { "@type": "Organization", "name": "RankForge" },
  "datePublished": "2026-05-25"
}`}
      </GlassCard>
    </div>
  );
}

function SectionHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono flex items-center gap-2">
        <Sparkles className="size-3 text-primary" /> {eyebrow}
      </div>
      <h2 className="text-2xl font-semibold tracking-tight mt-1">{title}</h2>
    </div>
  );
}
