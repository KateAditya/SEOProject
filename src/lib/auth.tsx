import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";

export type Role = "admin" | "user";
export type AuthUser = { email: string; name: string; role: Role; initials: string };

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => void;
};

const AuthCtx = createContext<AuthContextValue | null>(null);
const STORAGE_KEY = "rf:auth:user";

/** Mock credential map. Replace with real backend later. */
const CREDENTIALS: Record<string, { password: string; user: AuthUser }> = {
  "admin@rankforge.io": {
    password: "admin123",
    user: { email: "admin@rankforge.io", name: "Admin Owner", role: "admin", initials: "AO" },
  },
  "jordan@rankforge.io": {
    password: "user123",
    user: { email: "jordan@rankforge.io", name: "Jordan Davis", role: "user", initials: "JD" },
  },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch { /* noop */ }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const rec = CREDENTIALS[email.toLowerCase().trim()];
    if (!rec || rec.password !== password) {
      throw new Error("Invalid email or password");
    }
    setUser(rec.user);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rec.user)); } catch { /* noop */ }
    return rec.user;
  };

  const logout = () => {
    setUser(null);
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* noop */ }
  };

  return <AuthCtx.Provider value={{ user, loading, login, logout }}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

/** Client-side guard. Renders children only when conditions are met; otherwise navigates. */
export function RequireAuth({
  children, role,
}: { children: ReactNode; role?: Role }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate({ to: "/login", search: { redirect: path } as never, replace: true });
      return;
    }
    if (role && user.role !== role) {
      navigate({ to: "/", replace: true });
    }
  }, [loading, user, role, navigate, path]);

  if (loading || !user || (role && user.role !== role)) {
    return (
      <div className="min-h-screen grid place-items-center bg-background">
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <span className="size-2 rounded-full bg-primary animate-pulse" />
          Authenticating…
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
