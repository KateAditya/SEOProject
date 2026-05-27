import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Zap, ShieldCheck, User as UserIcon, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — RankForge" }] }),
  validateSearch: (s: Record<string, unknown>) => ({
    redirect: typeof s.redirect === "string" ? s.redirect : undefined,
  }),
  component: LoginPage,
});

const DEMO = [
  { label: "Admin", email: "admin@rankforge.io", password: "admin123", icon: ShieldCheck, hint: "Full org control & admin dashboard" },
  { label: "Member", email: "jordan@rankforge.io", password: "user123", icon: UserIcon, hint: "Standard workspace access" },
];

function LoginPage() {
  const { login, user, loading } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const search = Route.useSearch();

  const [email, setEmail] = useState("admin@rankforge.io");
  const [password, setPassword] = useState("admin123");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      const dest = search.redirect ?? (user.role === "admin" ? "/admin" : "/");
      navigate({ to: dest, replace: true });
    }
  }, [loading, user, search.redirect, navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const u = await login(email, password);
      const dest = search.redirect ?? (u.role === "admin" ? "/admin" : "/");
      navigate({ to: dest, replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
      setSubmitting(false);
    }
  };

  const pickDemo = (d: typeof DEMO[number]) => { setEmail(d.email); setPassword(d.password); setError(""); };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background text-foreground">
      {/* Left brand panel */}
      <div className="relative hidden lg:flex lg:w-1/2 flex-col justify-between p-10 overflow-hidden border-r border-border">
        <div className="absolute inset-0 grid-bg opacity-50 pointer-events-none" />
        <div className="absolute -top-32 -left-32 size-[420px] rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 size-[360px] rounded-full bg-accent/15 blur-3xl pointer-events-none" />

        <div className="relative flex items-center gap-2.5">
          <div className="size-9 rounded-lg bg-gradient-to-br from-primary to-accent grid place-items-center glow-primary">
            <Zap className="size-5 text-white" strokeWidth={2.5} />
          </div>
          <div className="leading-tight">
            <div className="text-base font-semibold tracking-tight">RankForge</div>
            <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">AI SEO OS · v2.4</div>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative max-w-md">
          <h1 className="text-4xl xl:text-5xl font-semibold tracking-tight leading-[1.05]">
            The AI SEO <span className="text-gradient">operating system</span> for modern teams.
          </h1>
          <p className="mt-5 text-[15px] text-muted-foreground leading-relaxed">
            Visual audits, intelligent restructuring, content engine and enterprise governance — unified in one workspace.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3 text-[12px]">
            {[
              ["SOC 2 Type II", "Compliance"],
              ["99.99%", "Uptime SLA"],
              ["12k+", "Teams onboard"],
              ["48ms", "p95 latency"],
            ].map(([v, l]) => (
              <div key={l} className="glass rounded-lg p-3">
                <div className="font-mono text-lg tracking-tight">{v}</div>
                <div className="text-muted-foreground text-[11px] uppercase tracking-wider">{l}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="relative text-[11px] text-muted-foreground font-mono uppercase tracking-widest">
          © RankForge · Theme: {theme}
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-10">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-[420px]">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="size-8 rounded-md bg-gradient-to-br from-primary to-accent grid place-items-center glow-primary">
              <Zap className="size-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="font-semibold tracking-tight">RankForge</span>
          </div>

          <div className="mb-6">
            <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">Welcome back</div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight">Sign in to your workspace</h2>
            <p className="mt-2 text-[13px] text-muted-foreground">Use a demo account below or your credentials.</p>
          </div>

          {/* Demo chips */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
            {DEMO.map((d) => {
              const Icon = d.icon;
              const active = email === d.email;
              return (
                <button
                  key={d.email}
                  type="button"
                  onClick={() => pickDemo(d)}
                  className={cn(
                    "text-left rounded-lg border p-3 transition group",
                    active
                      ? "border-primary/50 bg-primary/10"
                      : "border-border bg-surface hover:border-primary/30"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={cn("size-3.5", active ? "text-primary" : "text-muted-foreground")} />
                    <span className="text-[12px] font-medium">{d.label}</span>
                    {active && <span className="ml-auto text-[10px] font-mono text-primary">SELECTED</span>}
                  </div>
                  <div className="mt-1 text-[11px] text-muted-foreground truncate">{d.email}</div>
                  <div className="mt-0.5 text-[10px] text-muted-foreground/80">{d.hint}</div>
                </button>
              );
            })}
          </div>

          <form onSubmit={onSubmit} className="space-y-3">
            <div>
              <label className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="mt-1.5 w-full bg-surface border border-border rounded-md px-3 py-2.5 text-[14px] focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/15"
              />
            </div>
            <div>
              <label className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">Password</label>
              <div className="mt-1.5 relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full bg-surface border border-border rounded-md px-3 py-2.5 pr-10 text-[14px] focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-foreground hover:bg-background"
                  aria-label={showPw ? "Hide password" : "Show password"}
                >
                  {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-md border border-destructive/40 bg-destructive/10 text-destructive text-[12.5px] px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground text-[14px] font-medium px-4 py-2.5 rounded-md glow-primary transition disabled:opacity-60"
            >
              {submitting ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="mt-6 text-center text-[12px] text-muted-foreground">
            Need access? <Link to="/login" className="text-primary hover:underline">Contact your admin</Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
