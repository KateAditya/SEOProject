import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  LayoutDashboard, ScanSearch, FileText, Wand2, Swords, KeyRound,
  Settings2, FileBarChart, Zap, Sparkles, Bell, Search, Plus, ChevronDown,
  PanelLeftClose, PanelLeftOpen, ShieldCheck, Settings, Menu, X,
  Sun, Moon, LogOut, User as UserIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { moduleSubmenus, getDefaultTab } from "@/lib/moduleSubmenus";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard; badge?: string; adminOnly?: boolean };

const nav: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/auditor", label: "URL Auditor", icon: ScanSearch, badge: "AI" },
  { to: "/content", label: "Content Engine", icon: FileText },
  { to: "/restructure", label: "Page Restructurer", icon: Wand2, badge: "New" },
  { to: "/competitors", label: "Competitor Intel", icon: Swords },
  { to: "/keywords", label: "Keyword Planner", icon: KeyRound },
  { to: "/technical", label: "Technical SEO", icon: Settings2 },
  { to: "/reports", label: "Reports", icon: FileBarChart },
];

const accountNav: NavItem[] = [
  { to: "/admin", label: "Admin Console", icon: ShieldCheck, badge: "Pro", adminOnly: true },
  { to: "/settings", label: "Settings", icon: Settings },
];

const STORAGE_KEY = "rf:sidebar:collapsed";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const hash = useRouterState({ select: (s) => s.location.hash });
  const { user, loading, logout } = useAuth();
  const { theme, toggle: toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { setCollapsed(localStorage.getItem(STORAGE_KEY) === "1"); } catch { /* noop */ }
  }, []);

  // Redirect unauthenticated users to login
  useEffect(() => {
    if (!loading && !user) {
      navigate({ to: "/login", search: { redirect: path } as never, replace: true });
    }
  }, [loading, user, path, navigate]);

  // Close mobile drawer on route change
  useEffect(() => { setMobileOpen(false); }, [path]);

  // Click-outside for user menu
  useEffect(() => {
    if (!userMenuOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [userMenuOpen]);

  const toggleCollapsed = () => {
    setCollapsed((c) => {
      const next = !c;
      try { localStorage.setItem(STORAGE_KEY, next ? "1" : "0"); } catch { /* noop */ }
      return next;
    });
  };

  const handleLogout = () => { logout(); navigate({ to: "/login", replace: true }); };

  if (loading || !user) {
    return (
      <div className="min-h-screen grid place-items-center bg-background">
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <span className="size-2 rounded-full bg-primary animate-pulse" /> Loading workspace…
        </div>
      </div>
    );
  }

  const visibleAccountNav = accountNav.filter((n) => !n.adminOnly || user.role === "admin");

  const sidebarContent = (
    <>
      <div className={cn(
        "h-14 flex items-center border-b border-sidebar-border gap-2",
        collapsed ? "px-3 justify-center" : "px-4"
      )}>
        <Link to="/" className="flex items-center gap-2 min-w-0">
          <div className="size-7 rounded-md bg-gradient-to-br from-primary to-accent grid place-items-center glow-primary shrink-0">
            <Zap className="size-4 text-white" strokeWidth={2.5} />
          </div>
          {!collapsed && (
            <div className="leading-tight min-w-0">
              <div className="text-[15px] font-semibold tracking-tight">RankForge</div>
              <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">SEO OS · v2.4</div>
            </div>
          )}
        </Link>
        {!collapsed && (
          <button
            onClick={toggleCollapsed}
            className="ml-auto size-7 hidden md:grid place-items-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
            title="Collapse sidebar"
          >
            <PanelLeftClose className="size-3.5" />
          </button>
        )}
        <button
          onClick={() => setMobileOpen(false)}
          className="ml-auto size-7 md:hidden grid place-items-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
          aria-label="Close menu"
        >
          <X className="size-4" />
        </button>
      </div>

      <nav className="flex-1 px-2 py-3 overflow-y-auto overflow-x-hidden">
        {collapsed && (
          <button
            onClick={toggleCollapsed}
            className="w-full mb-2 h-8 hidden md:grid place-items-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="size-4" />
          </button>
        )}

        {!collapsed && (
          <div className="px-2 pb-1.5 text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Workspace</div>
        )}

        <div className="space-y-0.5">
          {nav.map((item) => (
            <NavRow key={item.to} item={item} path={path} hash={hash} collapsed={collapsed} />
          ))}
        </div>

        <div className={cn("mt-5 pt-3 border-t border-sidebar-border space-y-0.5")}>
          {!collapsed && (
            <div className="px-2 pb-1.5 text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Account</div>
          )}
          {visibleAccountNav.map((item) => (
            <NavRow key={item.to} item={item} path={path} hash={hash} collapsed={collapsed} />
          ))}
        </div>
      </nav>

      {!collapsed && (
        <div className="p-3 border-t border-sidebar-border">
          <div className="glass rounded-lg p-3">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
              <span className="size-1.5 rounded-full bg-accent pulse-ring" /> Credits
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-lg font-semibold tracking-tight">12,480</span>
              <span className="text-[11px] text-muted-foreground">/ 25k</span>
            </div>
            <div className="mt-2 h-1 rounded-full bg-surface-2 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: "50%" }} />
            </div>
          </div>
        </div>
      )}
    </>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "shrink-0 border-r border-sidebar-border bg-sidebar flex-col sticky top-0 h-screen transition-[width] duration-200",
          "hidden md:flex",
          collapsed ? "w-[68px]" : "w-[244px]"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="md:hidden fixed inset-0 z-40 bg-background/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="md:hidden fixed inset-y-0 left-0 z-50 w-[260px] bg-sidebar border-r border-sidebar-border flex flex-col"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="h-14 border-b border-border bg-background/80 backdrop-blur-xl sticky top-0 z-30 flex items-center px-3 sm:px-4 md:px-6 gap-2 sm:gap-3 md:gap-4">
          <button
            className="md:hidden size-9 grid place-items-center rounded-md hover:bg-surface text-foreground"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>

          <button className="hidden sm:flex items-center gap-2 text-[13px] hover:bg-surface px-2.5 py-1.5 rounded-md">
            <div className="size-5 rounded bg-gradient-to-br from-primary/70 to-accent/70" />
            <span className="hidden sm:inline">Acme Studios</span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </button>
          <span className="text-muted-foreground hidden lg:inline">/</span>
          <span className="text-[13px] text-muted-foreground hidden lg:inline">Production</span>

          <div className="flex-1 max-w-md mx-auto hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <input
                placeholder="Search audits, keywords, reports…"
                className="w-full bg-surface border border-border rounded-md pl-9 pr-16 py-1.5 text-[13px] placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
              />
              <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-2 border border-border text-muted-foreground">⌘K</kbd>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <button
              onClick={toggleTheme}
              className="size-9 grid place-items-center rounded-md hover:bg-surface text-foreground"
              title={theme === "dark" ? "Switch to light" : "Switch to dark"}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>

            <button className="size-9 grid place-items-center rounded-md hover:bg-surface relative" aria-label="Notifications">
              <Bell className="size-4" />
              <span className="absolute top-2 right-2 size-1.5 rounded-full bg-destructive" />
            </button>

            <Link
              to="/auditor"
              className="hidden sm:inline-flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground text-[13px] font-medium px-3 py-1.5 rounded-md glow-primary transition"
            >
              <Plus className="size-3.5" /> <span className="hidden md:inline">New Audit</span>
            </Link>

            {/* User menu */}
            <div ref={userMenuRef} className="relative">
              <button
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex items-center gap-2 pl-1 pr-1.5 py-1 rounded-md hover:bg-surface"
                aria-label="Account menu"
              >
                <div className="size-8 rounded-full bg-gradient-to-br from-primary to-accent grid place-items-center text-[11px] font-semibold text-white">
                  {user.initials}
                </div>
                <ChevronDown className="size-3 text-muted-foreground hidden sm:inline" />
              </button>
              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-64 rounded-lg border border-border bg-popover shadow-xl overflow-hidden z-50"
                  >
                    <div className="p-3 border-b border-border">
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-full bg-gradient-to-br from-primary to-accent grid place-items-center text-[12px] font-semibold text-white">
                          {user.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium truncate">{user.name}</div>
                          <div className="text-[11px] text-muted-foreground truncate">{user.email}</div>
                        </div>
                      </div>
                      <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/20">
                        {user.role === "admin" ? <ShieldCheck className="size-3" /> : <UserIcon className="size-3" />}
                        {user.role}
                      </div>
                    </div>
                    <div className="p-1.5">
                      <Link
                        to="/settings"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[13px] hover:bg-surface"
                      >
                        <Settings className="size-4 text-muted-foreground" /> Settings
                      </Link>
                      {user.role === "admin" && (
                        <Link
                          to="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[13px] hover:bg-surface"
                        >
                          <ShieldCheck className="size-4 text-muted-foreground" /> Admin Console
                        </Link>
                      )}
                      <button
                        onClick={toggleTheme}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[13px] hover:bg-surface"
                      >
                        {theme === "dark" ? <Sun className="size-4 text-muted-foreground" /> : <Moon className="size-4 text-muted-foreground" />}
                        Switch to {theme === "dark" ? "light" : "dark"} mode
                      </button>
                    </div>
                    <div className="p-1.5 border-t border-border">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[13px] text-destructive hover:bg-destructive/10"
                      >
                        <LogOut className="size-4" /> Sign out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}

function NavRow({
  item, path, hash, collapsed,
}: { item: NavItem; path: string; hash: string; collapsed: boolean }) {
  const active = item.to === "/" ? path === "/" : path.startsWith(item.to);
  const Icon = item.icon;
  const submenu = moduleSubmenus[item.to];
  const activeHash = hash?.replace(/^#/, "") || (submenu ? submenu[0].id : "");

  return (
    <div>
      <Link
        to={item.to}
        title={collapsed ? item.label : undefined}
        className={cn(
          "group relative flex items-center rounded-md text-[13px] transition-colors",
          collapsed ? "justify-center h-9 mx-1" : "gap-3 px-3 py-2",
          active
            ? "text-foreground bg-sidebar-accent"
            : "text-sidebar-foreground hover:text-foreground hover:bg-sidebar-accent/50"
        )}
      >
        {active && (
          <motion.div
            layoutId="nav-indicator"
            className="absolute left-0 top-1.5 bottom-1.5 w-[2px] bg-primary rounded-r"
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          />
        )}
        <Icon className={cn("size-4 shrink-0", active ? "text-primary" : "")} />
        {!collapsed && (
          <>
            <span className="flex-1 truncate">{item.label}</span>
            {item.badge && (
              <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/20">
                {item.badge}
              </span>
            )}
          </>
        )}
      </Link>

      <AnimatePresence initial={false}>
        {!collapsed && active && submenu && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="relative pl-6 mt-0.5 mb-1 space-y-0.5">
              <div className="absolute left-[14px] top-1 bottom-1 w-px bg-sidebar-border" />
              {submenu.map((s) => {
                const SubIcon = s.icon;
                const isActive = activeHash === s.id;
                return (
                  <Link
                    key={s.id}
                    to={item.to}
                    hash={s.id}
                    className={cn(
                      "relative flex items-center gap-2 px-2 py-1.5 rounded-md text-[12.5px] transition-colors",
                      isActive
                        ? "text-foreground bg-primary/10"
                        : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/40"
                    )}
                  >
                    {isActive && (
                      <span className="absolute -left-[10px] top-1/2 -translate-y-1/2 size-1.5 rounded-full bg-primary" />
                    )}
                    <SubIcon className={cn("size-3.5 shrink-0", isActive && "text-primary")} />
                    <span className="flex-1 truncate">{s.label}</span>
                    {s.badge && (
                      <span className="text-[9px] font-mono uppercase px-1 py-0.5 rounded bg-primary/15 text-primary border border-primary/20">
                        {s.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function PageHeader({
  eyebrow, title, description, actions,
}: { eyebrow?: string; title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 sm:gap-6 mb-6 sm:mb-8 flex-wrap">
      <div className="min-w-0">
        {eyebrow && (
          <div className="flex items-center gap-2 mb-2 text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
            <Sparkles className="size-3 text-primary" /> {eyebrow}
          </div>
        )}
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1.5 text-[13px] sm:text-[14px] text-muted-foreground max-w-2xl">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

/** Read the active submenu tab from URL hash, with fallback to first item. */
export function useActiveTab(routePath: string): string {
  const hash = useRouterState({ select: (s) => s.location.hash });
  const fallback = getDefaultTab(routePath) ?? "";
  return hash?.replace(/^#/, "") || fallback;
}
