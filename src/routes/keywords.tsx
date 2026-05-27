import { createFileRoute } from "@tanstack/react-router";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { GlassCard } from "@/components/ui-kit/primitives";
import { keywordClusters } from "@/lib/mockData";
import { Sparkles, Search } from "lucide-react";

export const Route = createFileRoute("/keywords")({
  head: () => ({ meta: [{ title: "Keyword Planner — RankForge" }] }),
  component: Keywords,
});

function Keywords() {
  const max = Math.max(...keywordClusters.map(k => k.volume));
  return (
    <AppLayout>
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8">
        <PageHeader eyebrow="Discovery" title="Keyword Planner" description="AI-clustered keywords grouped by semantic intent. Generate content plans in one click." actions={
          <button className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-[13px] font-medium glow-primary inline-flex items-center gap-2"><Sparkles className="size-3.5" /> Generate Content Plan</button>
        } />

        <GlassCard className="p-3 mb-6">
          <div className="flex items-center gap-2">
            <Search className="size-4 text-muted-foreground ml-2" />
            <input placeholder="Seed keyword e.g. 'ai seo optimization'" className="flex-1 bg-transparent px-2 py-2 text-[13px] focus:outline-none font-mono" />
            <button className="text-[12px] px-3 py-1.5 rounded bg-surface border border-border">Discover</button>
          </div>
        </GlassCard>

        <div className="grid grid-cols-2 gap-4">
          {keywordClusters.map(c => (
            <GlassCard key={c.cluster} className="p-5 hover:border-primary/30 transition group">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-[15px] font-semibold">{c.cluster}</div>
                  <div className="text-[11px] text-muted-foreground font-mono mt-0.5">{c.keywords} keywords · {c.intent}</div>
                </div>
                <span className="text-[10px] font-mono uppercase px-2 py-1 rounded border" style={{ color: c.color as string, borderColor: `color-mix(in oklab, ${c.color} 40%, transparent)`, background: `color-mix(in oklab, ${c.color} 12%, transparent)` }}>{c.intent}</span>
              </div>

              <div className="space-y-2 mt-4">
                <div>
                  <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1"><span>Search volume</span><span>{c.volume.toLocaleString()}</span></div>
                  <div className="h-1.5 rounded-full bg-surface-2 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(c.volume / max) * 100}%`, background: `linear-gradient(90deg, ${c.color}, color-mix(in oklab, ${c.color} 50%, var(--accent)))` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1"><span>Difficulty</span><span>KD {c.kd}</span></div>
                  <div className="h-1.5 rounded-full bg-surface-2 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-success via-warning to-destructive" style={{ width: `${c.kd}%` }} />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-border">
                {["how to", "best", "vs", "tool", "guide", "free"].slice(0, 5).map(t => (
                  <span key={t} className="text-[11px] font-mono px-2 py-0.5 rounded bg-surface border border-border text-muted-foreground">{c.cluster.split(" ")[0].toLowerCase()} {t}</span>
                ))}
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
