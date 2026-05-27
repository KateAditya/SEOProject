import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { GlassCard } from "@/components/ui-kit/primitives";
import { trendData } from "@/lib/mockData";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { Copy, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — RankForge" }] }),
  component: Settings,
});

const tabs = ["General", "API Keys", "AI Models", "Integrations", "Team", "Billing"] as const;

function Settings() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("API Keys");
  const [show, setShow] = useState(false);

  return (
    <AppLayout>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8">
        <PageHeader eyebrow="Workspace" title="Settings" description="Manage API keys, AI model routing, team members, and billing." />

        <div className="border-b border-border mb-8 flex gap-1">
          {tabs.map(t => (
            <button key={t} onClick={() => setTab(t)} className={cn(
              "px-4 py-2.5 text-[13px] relative transition",
              tab === t ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}>
              {t}
              {tab === t && <span className="absolute inset-x-2 bottom-0 h-0.5 bg-primary rounded-full" />}
            </button>
          ))}
        </div>

        {tab === "API Keys" && (
          <div className="space-y-4">
            <GlassCard className="p-6">
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono">Production key</div>
              <div className="text-lg font-semibold mt-0.5 mb-4">rf_live_***</div>
              <div className="flex items-center gap-2 p-3 rounded-md bg-surface border border-border font-mono text-[12px]">
                <span className="flex-1">{show ? "rf_live_8x4kP9aQ2nL7vR3mZ8jY6tH5wE1bN0cV4dF" : "rf_live_••••••••••••••••••••••••••••••••"}</span>
                <button onClick={() => setShow(!show)} className="text-muted-foreground hover:text-foreground p-1">{show ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}</button>
                <button className="text-muted-foreground hover:text-foreground p-1"><Copy className="size-3.5" /></button>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-4 text-[11px] font-mono">
                <div><div className="text-muted-foreground uppercase tracking-wider">Created</div><div className="mt-1 text-[12px] text-foreground">Oct 4, 2025</div></div>
                <div><div className="text-muted-foreground uppercase tracking-wider">Last used</div><div className="mt-1 text-[12px] text-foreground">2 min ago</div></div>
                <div><div className="text-muted-foreground uppercase tracking-wider">Status</div><div className="mt-1 text-[12px] text-success">● Active</div></div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono">Usage</div>
                  <div className="text-lg font-semibold mt-0.5">API requests · last 30 days</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-mono tabular-nums">428,912</div>
                  <div className="text-[11px] text-success font-mono">+18.4% vs prev</div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={trendData} margin={{ left: -20 }}>
                  <defs>
                    <linearGradient id="gU" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="audits" stroke="var(--color-accent)" strokeWidth={2} fill="url(#gU)" />
                </AreaChart>
              </ResponsiveContainer>
            </GlassCard>
          </div>
        )}

        {tab === "AI Models" && (
          <GlassCard className="p-6">
            <div className="text-lg font-semibold mb-4">Model routing rules</div>
            <div className="space-y-2">
              {[
                { task: "URL Audit", model: "RankForge GPT-5", cost: "$0.042/req" },
                { task: "Content Generation", model: "Claude Sonnet 4.5", cost: "$0.018/req" },
                { task: "Visual Analysis", model: "Vision Audit v2", cost: "$0.124/req" },
                { task: "Semantic Embedding", model: "RankForge Embed", cost: "$0.0008/req" },
              ].map(r => (
                <div key={r.task} className="flex items-center gap-4 p-3 rounded-md bg-surface border border-border">
                  <span className="text-[13px] font-medium w-40">{r.task}</span>
                  <span className="flex-1 text-[12px] font-mono text-muted-foreground">→ {r.model}</span>
                  <span className="text-[11px] font-mono text-accent">{r.cost}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        )}

        {tab !== "API Keys" && tab !== "AI Models" && (
          <GlassCard className="p-12 text-center">
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono">{tab}</div>
            <div className="text-lg font-semibold mt-1">Coming soon</div>
            <p className="text-[13px] text-muted-foreground mt-2 max-w-md mx-auto">This section is part of the RankForge roadmap and will ship in the next release.</p>
          </GlassCard>
        )}
      </div>
    </AppLayout>
  );
}
