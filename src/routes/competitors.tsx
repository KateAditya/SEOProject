import { createFileRoute } from "@tanstack/react-router";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { GlassCard } from "@/components/ui-kit/primitives";
import { competitors } from "@/lib/mockData";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { Swords, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/competitors")({
  head: () => ({ meta: [{ title: "Competitor Intel — RankForge" }] }),
  component: Competitors,
});

function Competitors() {
  return (
    <AppLayout>
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8">
        <PageHeader eyebrow="Intelligence" title="Competitor Intel" description="Compare domain authority, keyword overlap, and SERP opportunities across your competitive set." />

        <div className="grid grid-cols-4 gap-4 mb-6">
          {competitors.map(c => (
            <GlassCard key={c.name} className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[13px] font-medium">{c.name}</span>
                <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/20">DA {c.da}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div><div className="text-muted-foreground font-mono uppercase tracking-wider">Traffic</div><div className="text-[15px] font-mono mt-0.5">{c.traffic}</div></div>
                <div><div className="text-muted-foreground font-mono uppercase tracking-wider">Keywords</div><div className="text-[15px] font-mono mt-0.5">{(c.keywords/1000).toFixed(0)}k</div></div>
                <div><div className="text-muted-foreground font-mono uppercase tracking-wider">Overlap</div><div className="text-[15px] font-mono mt-0.5 text-accent">{c.overlap}%</div></div>
                <div><div className="text-muted-foreground font-mono uppercase tracking-wider">Gap</div><div className="text-[15px] font-mono mt-0.5 text-warning">{c.gap}</div></div>
              </div>
            </GlassCard>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <GlassCard className="p-6">
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono">Comparison</div>
            <div className="text-lg font-semibold mt-0.5 mb-4">Keyword overlap</div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={competitors} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={110} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="overlap" radius={[0, 4, 4, 0]}>
                  {competitors.map((_, i) => <Cell key={i} fill={`color-mix(in oklab, var(--primary) ${100 - i * 12}%, var(--accent))`} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono">Opportunities</div>
            <div className="text-lg font-semibold mt-0.5 mb-4">SERP gaps</div>
            <div className="space-y-3">
              {[
                { kw: "ai seo audit tool", vol: "12,400", gap: 8, by: "ahrefs.com" },
                { kw: "semantic content optimization", vol: "5,800", gap: 12, by: "semrush.com" },
                { kw: "core web vitals dashboard", vol: "9,200", gap: 4, by: "surferseo.com" },
                { kw: "schema markup generator ai", vol: "3,600", gap: 16, by: "clearscope.io" },
              ].map(o => (
                <div key={o.kw} className="flex items-center gap-3 p-3 rounded-md bg-surface border border-border">
                  <TrendingUp className="size-4 text-accent" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-medium font-mono truncate">{o.kw}</div>
                    <div className="text-[11px] text-muted-foreground">Vol {o.vol} · ranked by {o.by}</div>
                  </div>
                  <span className="text-[11px] font-mono text-warning">#{o.gap}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        <GlassCard className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Swords className="size-4 text-primary" />
            <span className="text-lg font-semibold">Content coverage matrix</span>
          </div>
          <div className="grid grid-cols-5 gap-px bg-border rounded-lg overflow-hidden text-[12px]">
            {["Topic", ...competitors.map(c => c.name.replace(".com", ""))].map(h => (
              <div key={h} className="bg-surface-2 px-3 py-2 font-mono uppercase tracking-wider text-[10px] text-muted-foreground">{h}</div>
            ))}
            {[
              ["AI SEO Tools", 100, 92, 78, 64],
              ["Semantic Search", 86, 88, 72, 80],
              ["Technical Audits", 94, 96, 82, 58],
              ["Content Optimization", 78, 84, 96, 92],
              ["Schema Markup", 88, 80, 64, 70],
              ["Core Web Vitals", 92, 86, 70, 52],
            ].flatMap((row, i) => [
              <div key={`r${i}`} className="bg-surface px-3 py-2.5 font-medium">{row[0]}</div>,
              ...row.slice(1).map((v, j) => (
                <div key={`c${i}${j}`} className="bg-surface px-3 py-2.5 font-mono tabular-nums" style={{ color: (v as number) >= 85 ? "var(--success)" : (v as number) >= 70 ? "var(--warning)" : "var(--destructive)" }}>
                  {v}%
                </div>
              )),
            ])}
          </div>
        </GlassCard>
      </div>
    </AppLayout>
  );
}
