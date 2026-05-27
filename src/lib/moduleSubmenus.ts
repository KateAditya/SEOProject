import type { ElementType } from "react";
import {
  Eye, Gauge, Wand2, Cpu, Camera, FileSearch, FileCode, GitCompare,
  PenSquare, ListTree, Brain, BookOpen, Link2, Code2,
  MousePointerClick, Smartphone, FileCode2,
  Users, Activity, ShieldCheck, CreditCard, KeyRound, Database,
} from "lucide-react";

export type SubmenuItem = {
  id: string;
  label: string;
  icon: ElementType;
  badge?: string;
};

/** Submenu registry keyed by route path. Shared between the sidebar and pages. */
export const moduleSubmenus: Record<string, SubmenuItem[]> = {
  "/auditor": [
    { id: "visual", label: "Visual Audit", icon: Eye, badge: "AI" },
    { id: "score", label: "SEO Score", icon: Gauge },
    { id: "recommendations", label: "AI Recommendations", icon: Wand2 },
    { id: "technical", label: "Technical SEO", icon: Cpu },
    { id: "screenshot", label: "Screenshot Analysis", icon: Camera },
    { id: "content", label: "Content Issues", icon: FileSearch },
    { id: "schema", label: "Schema Analysis", icon: FileCode },
    { id: "competitor", label: "Competitor Compare", icon: GitCompare },
  ],
  "/content": [
    { id: "writer", label: "AI Writer", icon: PenSquare, badge: "AI" },
    { id: "seo", label: "SEO Optimization", icon: Gauge },
    { id: "outline", label: "Outline Builder", icon: ListTree },
    { id: "entities", label: "Semantic Entities", icon: Brain },
    { id: "readability", label: "Readability", icon: BookOpen },
    { id: "internal", label: "Internal Linking", icon: Link2 },
    { id: "schema", label: "Schema Generator", icon: Code2 },
  ],
  "/restructure": [
    { id: "diff", label: "AI Diff Viewer", icon: Code2, badge: "AI" },
    { id: "before-after", label: "Before vs After", icon: GitCompare },
    { id: "seo", label: "SEO Improvements", icon: Gauge },
    { id: "cta", label: "CTA Optimization", icon: MousePointerClick },
    { id: "semantic", label: "Semantic SEO", icon: Brain },
    { id: "mobile", label: "Mobile Optimization", icon: Smartphone },
    { id: "prompt", label: "Generated Prompt", icon: FileCode2 },
  ],
  "/admin": [
    { id: "overview", label: "Overview", icon: Activity },
    { id: "users", label: "Users & Teams", icon: Users },
    { id: "roles", label: "Roles & Access", icon: ShieldCheck },
    { id: "billing", label: "Billing & Plans", icon: CreditCard },
    { id: "api", label: "API Keys", icon: KeyRound },
    { id: "audit-log", label: "Audit Log", icon: Database },
  ],
};

export function getSubmenu(path: string): SubmenuItem[] | undefined {
  return moduleSubmenus[path];
}

export function getDefaultTab(path: string): string | undefined {
  return moduleSubmenus[path]?.[0]?.id;
}
