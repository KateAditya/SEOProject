import { createFileRoute } from "@tanstack/react-router";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { GlassCard, ScoreRing } from "@/components/ui-kit/primitives";
import { reports } from "@/lib/mockData";
import { Download, FileBarChart, Plus } from "lucide-react";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [{ title: "Reports — RankForge" }] }),
  component: Reports,
});

function Reports() {
  return (
    <AppLayout>
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8">
        <PageHeader eyebrow="White-label" title="Reports" description="Enterprise-grade client reports with custom branding, screenshots, and AI commentary." actions={
          <button className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-[13px] font-medium glow-primary inline-flex items-center gap-2"><Plus className="size-3.5" /> New Report</button>
        } />

        <div className="grid grid-cols-3 gap-4">
          {reports.map(r => (
            <GlassCard key={r.id} className="p-0 overflow-hidden group hover:border-primary/30 transition">
              <div className="relative aspect-[16/10] bg-gradient-to-br from-surface-2 via-surface to-background border-b border-border overflow-hidden">
                <div className="absolute inset-4 rounded bg-background/60 backdrop-blur border border-border p-4">
                  <div className="h-2 w-16 rounded bg-muted-foreground/30 mb-3" />
                  <div className="h-3 w-3/4 rounded bg-foreground/80 mb-4" />
                  <div className="grid grid-cols-3 gap-1.5">
                    {[0,1,2].map(i => <div key={i} className="h-8 rounded bg-surface-2" />)}
                  </div>
                  <div className="mt-3 h-1 w-full rounded bg-surface-2" />
                  <div className="mt-1.5 h-1 w-2/3 rounded bg-surface-2" />
                </div>
                <div className="absolute top-3 right-3">
                  <ScoreRing score={r.score} size={56} stroke={5} />
                </div>
              </div>
              <div className="p-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">{r.client}</div>
                <div className="text-[14px] font-semibold mt-0.5">{r.name}</div>
                <div className="flex items-center justify-between mt-3 text-[11px] font-mono text-muted-foreground">
                  <span>{r.date} · {r.pages} pages</span>
                  <button className="text-primary inline-flex items-center gap-1 hover:underline"><Download className="size-3" /> PDF</button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
