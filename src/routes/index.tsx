import { createFileRoute } from "@tanstack/react-router";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { GlassCard, CountUp, Stagger, StaggerItem, SeverityBadge } from "@/components/ui-kit/primitives";
import { kpis, audits, trendData, healthData, aiModels, aiRecommendations } from "@/lib/mockData";
import {
  Activity, TrendingUp, FileText, AlertTriangle, ArrowUpRight, MoreHorizontal, Sparkles,
} from "lucide-react";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, PieChart, Pie, Cell,
} from "recharts";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — RankForge" },
      { name: "description", content: "Enterprise AI SEO mission control." },
    ],
  }),
  component: Dashboard,
});

const kpiCards = [
  { label: "Total Audits", value: kpis.totalAudits, delta: "+12.4%", icon: Activity, color: "text-primary" },
  { label: "Avg SEO Score", value: kpis.avgScore, suffix: "", delta: "+3.1", icon: TrendingUp, color: "text-accent" },
  { label: "Content Generated", value: kpis.contentPieces, delta: "+28", icon: FileText, color: "text-info" },
  { label: "Critical Issues", value: kpis.criticalIssues, delta: "-7", icon: AlertTriangle, color: "text-destructive" },
];

function Dashboard() {
  return (
    <AppLayout>
      <div className="relative">
        <div className="absolute inset-x-0 top-0 h-72 grid-bg pointer-events-none" />
        <div className="relative max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8">
          <PageHeader
            eyebrow="Mission Control"
            title="Welcome back, Jordan"
            description="Your AI SEO operating system is running optimally. 4 audits completed in the last 24 hours."
            actions={
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                <span className="size-1.5 rounded-full bg-accent pulse-ring" /> All systems operational
              </div>
            }
          />

          <Stagger className="grid grid-cols-4 gap-4 mb-8">
            {kpiCards.map((k) => (
              <StaggerItem key={k.label}>
                <GlassCard className="p-5 hover:border-primary/30 transition group">
                  <div className="flex items-start justify-between">
                    <div className={`size-9 rounded-lg bg-surface-2 grid place-items-center ${k.color}`}>
                      <k.icon className="size-4" />
                    </div>
                    <span className="text-[11px] font-mono text-muted-foreground">{k.delta}</span>
                  </div>
                  <div className="mt-6 text-[11px] uppercase tracking-widest text-muted-foreground">{k.label}</div>
                  <div className="mt-1 text-3xl font-semibold font-mono tabular-nums tracking-tight">
                    <CountUp value={k.value} />
                  </div>
                </GlassCard>
              </StaggerItem>
            ))}
          </Stagger>

          <div className="grid grid-cols-12 gap-4 mb-8">
            <GlassCard className="col-span-8 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Performance trend</div>
                  <div className="text-lg font-semibold mt-0.5">Avg SEO score · last 30 days</div>
                </div>
                <div className="flex gap-1.5 text-[11px] font-mono">
                  {["7D", "30D", "90D", "1Y"].map((p, i) => (
                    <button key={p} className={`px-2 py-1 rounded ${i === 1 ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-surface"}`}>{p}</button>
                  ))}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={trendData} margin={{ left: -20, right: 0, top: 10 }}>
                  <defs>
                    <linearGradient id="gScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="score" stroke="var(--color-primary)" strokeWidth={2} fill="url(#gScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </GlassCard>

            <GlassCard className="col-span-4 p-6">
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground">SEO Health</div>
              <div className="text-lg font-semibold mt-0.5 mb-2">Portfolio status</div>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={healthData} dataKey="value" innerRadius={55} outerRadius={80} paddingAngle={3} strokeWidth={0}>
                    {healthData.map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {healthData.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-[12px]">
                    <span className="flex items-center gap-2"><span className="size-2 rounded-sm" style={{ background: d.color }} /> {d.name}</span>
                    <span className="font-mono tabular-nums text-muted-foreground">{d.value}%</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          <div className="grid grid-cols-12 gap-4 mb-8">
            <GlassCard className="col-span-8 p-0 overflow-hidden">
              <div className="flex items-center justify-between p-5 border-b border-border">
                <div>
                  <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Recent activity</div>
                  <div className="text-lg font-semibold mt-0.5">Latest audits</div>
                </div>
                <button className="text-[12px] text-muted-foreground hover:text-foreground">View all →</button>
              </div>
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border">
                    <th className="text-left font-normal px-5 py-2.5">URL</th>
                    <th className="text-left font-normal py-2.5">Category</th>
                    <th className="text-left font-normal py-2.5">Issues</th>
                    <th className="text-right font-normal py-2.5">Score</th>
                    <th className="text-right font-normal px-5 py-2.5">When</th>
                  </tr>
                </thead>
                <tbody>
                  {audits.slice(0, 6).map((a) => (
                    <tr key={a.id} className="border-b border-border/60 last:border-0 hover:bg-surface/50 transition">
                      <td className="px-5 py-3">
                        <div className="font-medium">{a.domain}</div>
                        <div className="text-[11px] text-muted-foreground font-mono truncate max-w-[280px]">{a.url}</div>
                      </td>
                      <td className="py-3 text-muted-foreground">{a.category}</td>
                      <td className="py-3 font-mono tabular-nums">{a.issues}</td>
                      <td className="py-3 text-right">
                        <span className={`font-mono tabular-nums ${a.score >= 85 ? "text-success" : a.score >= 70 ? "text-warning" : "text-destructive"}`}>{a.score}</span>
                      </td>
                      <td className="px-5 py-3 text-right text-muted-foreground text-[12px]">{a.createdAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </GlassCard>

            <GlassCard className="col-span-4 p-5">
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground">AI Infrastructure</div>
              <div className="text-lg font-semibold mt-0.5 mb-4">Model status</div>
              <div className="space-y-3">
                {aiModels.map((m) => (
                  <div key={m.name} className="flex items-center gap-3">
                    <span className={`size-1.5 rounded-full ${m.status === "operational" ? "bg-success" : "bg-warning"}`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium truncate">{m.name}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">{m.requests} req · {m.latency}ms p50</div>
                    </div>
                    <MoreHorizontal className="size-3.5 text-muted-foreground" />
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" />
                <div className="text-lg font-semibold">AI Recommendations</div>
                <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/20">Live</span>
              </div>
              <button className="text-[12px] text-muted-foreground hover:text-foreground">Configure →</button>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {aiRecommendations.map((r) => (
                <div key={r.title} className="group rounded-lg border border-border bg-surface p-4 hover:border-primary/40 transition cursor-pointer">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-accent">{r.impact}</span>
                    <ArrowUpRight className="size-3.5 text-muted-foreground group-hover:text-primary transition" />
                  </div>
                  <div className="text-[13px] font-medium leading-snug mb-3">{r.title}</div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground">
                    <span>{r.confidence}% conf.</span>
                    <span>{r.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </AppLayout>
  );
}
