import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { GlassCard, SeverityBadge } from "@/components/ui-kit/primitives";
import { technicalIssues } from "@/lib/mockData";
import { ChevronDown, Gauge, Activity, Zap, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/technical")({
  head: () => ({ meta: [{ title: "Technical SEO — RankForge" }] }),
  component: Technical,
});

const cwv = [
  { label: "LCP", val: "1.8s", target: "< 2.5s", good: true, icon: Gauge },
  { label: "INP", val: "142ms", target: "< 200ms", good: true, icon: Zap },
  { label: "CLS", val: "0.08", target: "< 0.1", good: true, icon: Activity },
  { label: "TTFB", val: "640ms", target: "< 800ms", good: true, icon: Gauge },
];

function Technical() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <AppLayout>
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8">
        <PageHeader eyebrow="Diagnostics" title="Technical SEO" description="Core Web Vitals, crawlability, indexing, and schema validation — with AI-generated fixes." />

        <div className="grid grid-cols-4 gap-4 mb-6">
          {cwv.map(m => (
            <GlassCard key={m.label} className="p-5">
              <div className="flex items-start justify-between">
                <div className={cn("size-9 rounded-lg grid place-items-center", m.good ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive")}>
                  <m.icon className="size-4" />
                </div>
                <span className="text-[10px] font-mono text-muted-foreground">{m.target}</span>
              </div>
              <div className="mt-5 text-[11px] uppercase tracking-widest text-muted-foreground">{m.label}</div>
              <div className="text-3xl font-mono tabular-nums tracking-tight mt-1">{m.val}</div>
            </GlassCard>
          ))}
        </div>

        <GlassCard className="p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono">All issues</div>
              <div className="text-lg font-semibold mt-0.5">{technicalIssues.reduce((a, b) => a + b.count, 0)} findings across 4 categories</div>
            </div>
          </div>
          <div className="divide-y divide-border">
            {technicalIssues.map((issue, i) => (
              <div key={issue.title}>
                <button onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center gap-4 px-5 py-4 hover:bg-surface/50 text-left transition">
                  <SeverityBadge severity={issue.severity} />
                  <div className="flex-1">
                    <div className="text-[13px] font-medium">{issue.title}</div>
                    <div className="text-[11px] text-muted-foreground font-mono">{issue.category}</div>
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-surface border border-border">{issue.count} pages</span>
                  <ChevronDown className={cn("size-4 text-muted-foreground transition", open === i && "rotate-180")} />
                </button>
                <AnimatePresence>
                  {open === i && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="px-5 pb-5 grid grid-cols-2 gap-4">
                        <div className="text-[12px] text-muted-foreground leading-relaxed">
                          This issue affects {issue.count} pages across your domain. It directly impacts {issue.category.toLowerCase()} performance and can suppress rankings on competitive queries.
                        </div>
                        <div className="rounded-md border border-primary/30 bg-primary/5 p-3">
                          <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-primary mb-1.5"><Sparkles className="size-3" /> AI Fix</div>
                          <div className="text-[12px] leading-relaxed">Apply the recommended remediation via the page restructurer, or export a fix patch for your developer to apply manually.</div>
                          <button className="mt-2 text-[11px] font-medium text-primary hover:underline">Generate fix patch →</button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </AppLayout>
  );
}
