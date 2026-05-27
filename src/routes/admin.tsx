import { createFileRoute } from "@tanstack/react-router";
import { AppLayout, PageHeader, useActiveTab } from "@/components/layout/AppLayout";
import { WorkspaceShell, ToolbarButton } from "@/components/layout/WorkspaceShell";
import { moduleSubmenus } from "@/lib/moduleSubmenus";
import { GlassCard, CountUp, SeverityBadge } from "@/components/ui-kit/primitives";
import { RequireAuth } from "@/lib/auth";
import {
  Users, Activity, ShieldCheck, CreditCard, KeyRound, Database,
  Download, Plus, MoreHorizontal, TrendingUp, Server, Cpu,
  CheckCircle2, AlertTriangle, Copy, Trash2, RefreshCcw,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip,
  BarChart, Bar, CartesianGrid,
} from "recharts";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — RankForge" }] }),
  component: () => (
    <RequireAuth role="admin">
      <Admin />
    </RequireAuth>
  ),
});

const submenu = moduleSubmenus["/admin"];

/* ---------- Mock admin data ---------- */
const users = [
  { id: "u_01", name: "Jordan Davis", email: "jordan@acme.io", role: "Owner", status: "active", seats: "Pro", last: "2m ago" },
  { id: "u_02", name: "Priya Shah", email: "priya@acme.io", role: "Admin", status: "active", seats: "Pro", last: "12m ago" },
  { id: "u_03", name: "Marco Lin", email: "marco@acme.io", role: "Editor", status: "active", seats: "Pro", last: "1h ago" },
  { id: "u_04", name: "Sara Okafor", email: "sara@acme.io", role: "Editor", status: "pending", seats: "Pro", last: "—" },
  { id: "u_05", name: "Tom Becker", email: "tom@acme.io", role: "Viewer", status: "active", seats: "Lite", last: "5h ago" },
  { id: "u_06", name: "Ana Reyes", email: "ana@acme.io", role: "Editor", status: "suspended", seats: "Pro", last: "3d ago" },
];

const orgUsage = Array.from({ length: 14 }, (_, i) => ({
  d: `D${i + 1}`,
  audits: 40 + Math.round(Math.sin(i / 2) * 14 + i * 1.4 + Math.random() * 8),
  ai: 200 + Math.round(Math.cos(i / 3) * 60 + i * 6 + Math.random() * 30),
}));

const auditLog = [
  { ts: "10:42:18", actor: "jordan@acme.io", action: "user.invite", target: "sara@acme.io", sev: "info" as const },
  { ts: "10:31:04", actor: "priya@acme.io", action: "billing.upgrade", target: "Plan → Enterprise", sev: "success" as const },
  { ts: "09:58:51", actor: "system", action: "api_key.rotate", target: "key_live_3f9a", sev: "warning" as const },
  { ts: "09:14:33", actor: "marco@acme.io", action: "role.change", target: "tom@acme.io → Viewer", sev: "info" as const },
  { ts: "08:47:02", actor: "ana@acme.io", action: "user.suspend", target: "—", sev: "critical" as const },
  { ts: "08:12:55", actor: "jordan@acme.io", action: "settings.update", target: "SSO domain verified", sev: "success" as const },
];

const apiKeys = [
  { id: "key_live_3f9a", label: "Production · web", created: "2025-12-14", scope: "audits:read, audits:write", last: "32s ago" },
  { id: "key_live_8b21", label: "CI · GitHub Actions", created: "2025-11-02", scope: "audits:read", last: "4h ago" },
  { id: "key_test_77ce", label: "Sandbox", created: "2025-09-18", scope: "*", last: "1d ago" },
];

const roles = [
  { name: "Owner", count: 1, color: "text-destructive", perms: ["Billing", "Org", "All modules", "API keys", "Members"] },
  { name: "Admin", count: 2, color: "text-primary", perms: ["Org", "All modules", "API keys", "Members"] },
  { name: "Editor", count: 7, color: "text-accent", perms: ["All modules · write", "Content publish"] },
  { name: "Viewer", count: 14, color: "text-muted-foreground", perms: ["All modules · read"] },
];

function Admin() {
  const active = useActiveTab("/admin");

  return (
    <AppLayout>
      <WorkspaceShell
        moduleName="Admin Console"
        submenu={submenu}
        activeId={active}
        inspectorTitle="Org Health"
        toolbarLeft={
          <div className="hidden lg:flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground bg-surface border border-border rounded-md px-2 py-1">
            <ShieldCheck className="size-3 text-primary" />
            Acme Studios · Enterprise
          </div>
        }
        toolbarRight={
          <>
            <ToolbarButton icon={Download} label="Export" />
            <button className="h-8 px-3 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-[12px] font-medium glow-primary inline-flex items-center gap-1.5">
              <Plus className="size-3" /> Invite member
            </button>
          </>
        }
        inspector={<OrgHealthInspector />}
      >
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8">
          {active === "overview" && <OverviewPanel />}
          {active === "users" && <UsersPanel />}
          {active === "roles" && <RolesPanel />}
          {active === "billing" && <BillingPanel />}
          {active === "api" && <ApiKeysPanel />}
          {active === "audit-log" && <AuditLogPanel />}
        </div>
      </WorkspaceShell>
    </AppLayout>
  );
}

/* ---------- Overview ---------- */
function OverviewPanel() {
  const kpis = [
    { label: "Active members", value: 24, delta: "+3", icon: Users, color: "text-primary" },
    { label: "Audits this month", value: 1284, delta: "+12.4%", icon: Activity, color: "text-accent" },
    { label: "AI requests", value: 48210, delta: "+8.1%", icon: Cpu, color: "text-info" },
    { label: "Open incidents", value: 1, delta: "-2", icon: AlertTriangle, color: "text-warning" },
  ];
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Admin overview"
        title="Organization control plane"
        description="Workspace-wide health, usage, and access at a glance. All actions are audit-logged."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <GlassCard key={k.label} className="p-5">
            <div className="flex items-start justify-between">
              <div className={`size-9 rounded-lg bg-surface-2 grid place-items-center ${k.color}`}>
                <k.icon className="size-4" />
              </div>
              <span className="text-[11px] font-mono text-muted-foreground">{k.delta}</span>
            </div>
            <div className="mt-5 text-[11px] uppercase tracking-widest text-muted-foreground">{k.label}</div>
            <div className="mt-1 text-3xl font-semibold font-mono tabular-nums tracking-tight">
              <CountUp value={k.value} />
            </div>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassCard className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Workspace usage</div>
              <div className="text-lg font-semibold mt-0.5">Audits vs AI requests · 14 days</div>
            </div>
            <span className="text-[11px] font-mono text-accent">Healthy</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={orgUsage} margin={{ left: -10, right: 0, top: 10 }}>
              <defs>
                <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="d" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="ai" stroke="var(--color-accent)" strokeWidth={2} fill="url(#gB)" />
              <Area type="monotone" dataKey="audits" stroke="var(--color-primary)" strokeWidth={2} fill="url(#gA)" />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">System status</div>
          <div className="text-lg font-semibold mt-0.5 mb-4">Subsystems</div>
          <div className="space-y-3">
            {[
              { l: "API gateway", s: "operational", v: "99.99%" },
              { l: "AI inference", s: "operational", v: "99.92%" },
              { l: "Crawler fleet", s: "degraded", v: "97.10%" },
              { l: "Vector store", s: "operational", v: "99.97%" },
              { l: "Webhook delivery", s: "operational", v: "99.81%" },
            ].map((r) => (
              <div key={r.l} className="flex items-center gap-3">
                <span className={cn(
                  "size-1.5 rounded-full",
                  r.s === "operational" ? "bg-success pulse-ring" : "bg-warning"
                )} />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium truncate">{r.l}</div>
                  <div className="text-[11px] text-muted-foreground font-mono capitalize">{r.s}</div>
                </div>
                <span className="text-[11px] font-mono tabular-nums text-muted-foreground">{r.v}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Recent activity</div>
            <div className="text-lg font-semibold mt-0.5">Latest admin events</div>
          </div>
          <button className="text-[12px] text-muted-foreground hover:text-foreground">Full log →</button>
        </div>
        <AuditLogTable rows={auditLog.slice(0, 5)} />
      </GlassCard>
    </div>
  );
}

/* ---------- Users ---------- */
function UsersPanel() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Members"
        title="Users & teams"
        description="Invite, manage, and audit access for everyone in your workspace."
      />

      <div className="flex items-center gap-2 flex-wrap">
        <input
          placeholder="Search members…"
          className="bg-surface border border-border rounded-md px-3 py-1.5 text-[13px] placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 min-w-[240px]"
        />
        {(["All", "Owners", "Admins", "Editors", "Viewers", "Pending"]).map((t, i) => (
          <button key={t} className={cn(
            "px-2.5 py-1.5 rounded-md text-[12px] border transition",
            i === 0 ? "bg-primary/15 text-primary border-primary/30" : "bg-surface border-border text-muted-foreground hover:text-foreground"
          )}>{t}</button>
        ))}
      </div>

      <GlassCard className="p-0 overflow-hidden">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border">
              <th className="text-left font-normal px-5 py-2.5">Member</th>
              <th className="text-left font-normal py-2.5">Role</th>
              <th className="text-left font-normal py-2.5">Seat</th>
              <th className="text-left font-normal py-2.5">Status</th>
              <th className="text-right font-normal py-2.5">Last active</th>
              <th className="text-right font-normal px-5 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-border/60 last:border-0 hover:bg-surface/50 transition">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="size-7 rounded-full bg-gradient-to-br from-primary to-accent grid place-items-center text-[10px] font-semibold">
                      {u.name.split(" ").map(p => p[0]).join("")}
                    </div>
                    <div>
                      <div className="font-medium">{u.name}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td className="py-3">
                  <span className={cn(
                    "text-[11px] font-mono px-1.5 py-0.5 rounded border",
                    u.role === "Owner" && "bg-destructive/10 text-destructive border-destructive/30",
                    u.role === "Admin" && "bg-primary/10 text-primary border-primary/30",
                    u.role === "Editor" && "bg-accent/10 text-accent border-accent/30",
                    u.role === "Viewer" && "bg-surface-2 text-muted-foreground border-border",
                  )}>{u.role}</span>
                </td>
                <td className="py-3 text-muted-foreground">{u.seats}</td>
                <td className="py-3">
                  <span className={cn(
                    "inline-flex items-center gap-1.5 text-[11px] font-mono capitalize",
                    u.status === "active" && "text-success",
                    u.status === "pending" && "text-warning",
                    u.status === "suspended" && "text-destructive",
                  )}>
                    <span className={cn(
                      "size-1.5 rounded-full",
                      u.status === "active" && "bg-success",
                      u.status === "pending" && "bg-warning",
                      u.status === "suspended" && "bg-destructive",
                    )} />
                    {u.status}
                  </span>
                </td>
                <td className="py-3 text-right text-muted-foreground text-[12px]">{u.last}</td>
                <td className="px-5 py-3 text-right">
                  <button className="size-7 grid place-items-center rounded hover:bg-surface text-muted-foreground inline-grid">
                    <MoreHorizontal className="size-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}

/* ---------- Roles ---------- */
function RolesPanel() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Access control"
        title="Roles & permissions"
        description="Granular, audit-logged role-based access. Custom roles available on Enterprise."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {roles.map((r, i) => (
          <motion.div key={r.name} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <GlassCard className="p-5 h-full">
              <div className="flex items-center justify-between">
                <div className={cn("text-[11px] uppercase tracking-wider font-mono", r.color)}>{r.name}</div>
                <span className="text-[11px] font-mono text-muted-foreground">{r.count} members</span>
              </div>
              <div className="mt-4 space-y-1.5">
                {r.perms.map(p => (
                  <div key={p} className="flex items-center gap-2 text-[12px] text-muted-foreground">
                    <CheckCircle2 className="size-3 text-success" /> {p}
                  </div>
                ))}
              </div>
              <button className="mt-5 w-full h-8 rounded-md bg-surface border border-border text-[12px] text-muted-foreground hover:text-foreground hover:border-primary/40 transition">
                Edit role
              </button>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      <GlassCard className="p-6">
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Custom role</div>
        <div className="text-lg font-semibold mt-0.5">Build a tailored permission set</div>
        <p className="text-[13px] text-muted-foreground mt-1 max-w-2xl">
          Compose granular permissions across modules (Audits, Content, Restructure, Reports) and lifecycle actions (read · write · publish · invite).
        </p>
        <button className="mt-4 inline-flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground text-[12px] font-medium px-3 py-1.5 rounded-md glow-primary">
          <Plus className="size-3" /> New custom role
        </button>
      </GlassCard>
    </div>
  );
}

/* ---------- Billing ---------- */
function BillingPanel() {
  const monthly = [
    { m: "Jan", v: 1240 }, { m: "Feb", v: 1180 }, { m: "Mar", v: 1320 },
    { m: "Apr", v: 1410 }, { m: "May", v: 1380 }, { m: "Jun", v: 1620 },
  ];
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Billing"
        title="Plans & invoices"
        description="Enterprise plan · billed annually · next renewal Mar 14, 2026"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassCard className="p-6 lg:col-span-2 relative overflow-hidden">
          <div className="absolute -right-10 -top-10 size-48 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
          <div className="relative">
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Current plan</div>
            <div className="mt-1 flex items-baseline gap-3">
              <div className="text-3xl font-semibold tracking-tight">Enterprise</div>
              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/20">Active</span>
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-4xl font-mono tabular-nums">$1,620</span>
              <span className="text-[13px] text-muted-foreground">/month</span>
            </div>
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { l: "Seats", v: "24 / 50" },
                { l: "Audits", v: "1,284 / 5k" },
                { l: "AI credits", v: "48.2k / 100k" },
              ].map(s => (
                <div key={s.l} className="rounded-md border border-border bg-surface p-3">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">{s.l}</div>
                  <div className="text-[15px] font-mono tabular-nums mt-1">{s.v}</div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex gap-2">
              <button className="h-9 px-4 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-[13px] font-medium glow-primary">Manage plan</button>
              <button className="h-9 px-4 rounded-md bg-surface border border-border text-[13px] text-muted-foreground hover:text-foreground">Download invoice</button>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Spend trend</div>
          <div className="text-lg font-semibold mt-0.5 mb-2">Last 6 months</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={monthly} margin={{ left: -10, right: 0, top: 10 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="m" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="v" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      <GlassCard className="p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Recent invoices</div>
          <div className="text-lg font-semibold mt-0.5">Billing history</div>
        </div>
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border">
              <th className="text-left font-normal px-5 py-2.5">Invoice</th>
              <th className="text-left font-normal py-2.5">Period</th>
              <th className="text-left font-normal py-2.5">Status</th>
              <th className="text-right font-normal py-2.5">Amount</th>
              <th className="text-right font-normal px-5 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {[
              { id: "INV-2026-002", p: "Feb 2026", s: "paid", a: "$1,620.00" },
              { id: "INV-2026-001", p: "Jan 2026", s: "paid", a: "$1,620.00" },
              { id: "INV-2025-012", p: "Dec 2025", s: "paid", a: "$1,380.00" },
              { id: "INV-2025-011", p: "Nov 2025", s: "paid", a: "$1,380.00" },
            ].map(r => (
              <tr key={r.id} className="border-b border-border/60 last:border-0 hover:bg-surface/50">
                <td className="px-5 py-3 font-mono text-[12px]">{r.id}</td>
                <td className="py-3 text-muted-foreground">{r.p}</td>
                <td className="py-3"><SeverityBadge severity="success" /></td>
                <td className="py-3 text-right font-mono tabular-nums">{r.a}</td>
                <td className="px-5 py-3 text-right">
                  <button className="text-[12px] text-muted-foreground hover:text-foreground">Download</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}

/* ---------- API Keys ---------- */
function ApiKeysPanel() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="API"
        title="API keys"
        description="Programmatic access to RankForge. Rotate often, scope tightly."
        actions={
          <button className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground text-[12px] font-medium px-3 py-1.5 rounded-md glow-primary">
            <Plus className="size-3" /> Create key
          </button>
        }
      />

      <GlassCard className="p-4 border-warning/30 bg-warning/5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="size-4 text-warning mt-0.5" />
          <div className="text-[12.5px]">
            <div className="font-medium">Rotate keys every 90 days</div>
            <div className="text-muted-foreground mt-0.5">
              <span className="font-mono">key_live_3f9a</span> is approaching its 90-day rotation window.
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="space-y-3">
        {apiKeys.map((k) => (
          <GlassCard key={k.id} className="p-4 flex items-center gap-4 flex-wrap">
            <div className="size-9 rounded-md bg-surface-2 grid place-items-center shrink-0">
              <KeyRound className="size-4 text-primary" />
            </div>
            <div className="flex-1 min-w-[200px]">
              <div className="text-[13px] font-medium">{k.label}</div>
              <div className="text-[11px] font-mono text-muted-foreground truncate">{k.id} · created {k.created}</div>
            </div>
            <div className="text-[11px] font-mono text-muted-foreground hidden md:block">{k.scope}</div>
            <div className="text-[11px] font-mono text-muted-foreground">used {k.last}</div>
            <div className="flex items-center gap-1.5">
              <button className="size-8 grid place-items-center rounded-md hover:bg-surface text-muted-foreground" title="Copy"><Copy className="size-3.5" /></button>
              <button className="size-8 grid place-items-center rounded-md hover:bg-surface text-muted-foreground" title="Rotate"><RefreshCcw className="size-3.5" /></button>
              <button className="size-8 grid place-items-center rounded-md hover:bg-destructive/10 text-destructive" title="Revoke"><Trash2 className="size-3.5" /></button>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

/* ---------- Audit Log ---------- */
function AuditLogPanel() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Compliance"
        title="Audit log"
        description="Immutable, time-ordered record of every admin and system event. Exportable to SIEM."
        actions={
          <button className="inline-flex items-center gap-1.5 bg-surface border border-border text-[12px] px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground">
            <Download className="size-3.5" /> Export CSV
          </button>
        }
      />
      <GlassCard className="p-0 overflow-hidden">
        <AuditLogTable rows={auditLog} />
      </GlassCard>
    </div>
  );
}

function AuditLogTable({ rows }: { rows: typeof auditLog }) {
  return (
    <table className="w-full text-[13px]">
      <thead>
        <tr className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border">
          <th className="text-left font-normal px-5 py-2.5">Time</th>
          <th className="text-left font-normal py-2.5">Actor</th>
          <th className="text-left font-normal py-2.5">Action</th>
          <th className="text-left font-normal py-2.5">Target</th>
          <th className="text-right font-normal px-5 py-2.5">Severity</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-b border-border/60 last:border-0 hover:bg-surface/50">
            <td className="px-5 py-3 font-mono text-[11px] text-muted-foreground">{r.ts}</td>
            <td className="py-3 font-mono text-[12px]">{r.actor}</td>
            <td className="py-3 font-mono text-[12px] text-primary">{r.action}</td>
            <td className="py-3 text-muted-foreground">{r.target}</td>
            <td className="px-5 py-3 text-right"><SeverityBadge severity={r.sev} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ---------- Inspector ---------- */
function OrgHealthInspector() {
  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono mb-3">Workspace health</div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { l: "SLA", v: "99.9%", c: "text-success" },
            { l: "Seats", v: "48%", c: "text-primary" },
            { l: "AI use", v: "48%", c: "text-accent" },
          ].map(b => (
            <div key={b.l} className="p-2 rounded-md bg-surface border border-border text-center">
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-mono">{b.l}</div>
              <div className={cn("text-sm font-mono mt-0.5", b.c)}>{b.v}</div>
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono mb-3">Security posture</div>
        <div className="space-y-2">
          {[
            { l: "SSO enforced", ok: true },
            { l: "SCIM provisioning", ok: true },
            { l: "2FA required", ok: true },
            { l: "IP allow-list", ok: false },
            { l: "Audit log export", ok: true },
          ].map(s => (
            <div key={s.l} className="flex items-center justify-between p-2.5 rounded-md bg-surface border border-border">
              <span className="text-[12px]">{s.l}</span>
              {s.ok
                ? <CheckCircle2 className="size-3.5 text-success" />
                : <AlertTriangle className="size-3.5 text-warning" />}
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono mb-3">Infrastructure</div>
        <div className="rounded-md border border-border bg-surface p-3">
          <div className="flex items-center gap-2 text-[12px]">
            <Server className="size-3.5 text-primary" />
            <span>Region: us-east-1 (primary)</span>
          </div>
          <div className="flex items-center gap-2 text-[12px] mt-2">
            <TrendingUp className="size-3.5 text-accent" />
            <span>p50 latency: 142ms</span>
          </div>
          <div className="flex items-center gap-2 text-[12px] mt-2">
            <Database className="size-3.5 text-info" />
            <span>Data residency: US</span>
          </div>
        </div>
      </div>
    </div>
  );
}
