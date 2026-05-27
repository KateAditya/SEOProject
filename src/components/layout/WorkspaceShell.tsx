import { useState, type ReactNode, type ElementType } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, PanelRightOpen, PanelRightClose, Maximize2, Minimize2, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SubmenuItem } from "@/lib/moduleSubmenus";

export type { SubmenuItem };

type WorkspaceShellProps = {
  moduleName: string;
  /** Currently active submenu id (read from URL hash by pages via useActiveTab) */
  activeId?: string;
  /** Submenu list — used for breadcrumb label only */
  submenu?: SubmenuItem[];
  toolbarLeft?: ReactNode;
  toolbarRight?: ReactNode;
  children: ReactNode;
  inspector?: ReactNode;
  inspectorTitle?: string;
};

export function WorkspaceShell({
  moduleName, submenu, activeId,
  toolbarLeft, toolbarRight, children, inspector, inspectorTitle = "Inspector",
}: WorkspaceShellProps) {
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const active = submenu?.find((s) => s.id === activeId) ?? submenu?.[0];

  return (
    <div className="relative flex min-h-[calc(100vh-3.5rem)]">
      <section className={cn("flex-1 min-w-0 flex flex-col", fullscreen && "fixed inset-0 z-50 bg-background")}>
        {/* Contextual toolbar */}
        <div className="h-12 px-4 md:px-6 border-b border-border bg-background/70 backdrop-blur-xl sticky top-14 z-20 flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-[12px] min-w-0">
            <span className="text-muted-foreground truncate">{moduleName}</span>
            {active && (
              <>
                <ChevronRight className="size-3 text-muted-foreground/60 shrink-0" />
                <span className="font-medium truncate flex items-center gap-1.5">
                  <active.icon className="size-3.5 text-primary" />
                  {active.label}
                </span>
              </>
            )}
          </div>

          <div className="ml-2 hidden md:flex items-center gap-1.5">
            {toolbarLeft}
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            {toolbarRight}
            <button
              onClick={() => setFullscreen((v) => !v)}
              className="hidden md:grid size-8 place-items-center rounded-md hover:bg-surface text-muted-foreground"
              title={fullscreen ? "Exit focus" : "Focus mode"}
            >
              {fullscreen ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
            </button>
            {inspector && (
              <button
                onClick={() => setInspectorOpen((v) => !v)}
                className={cn(
                  "h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 text-[12px] border transition",
                  inspectorOpen
                    ? "bg-primary/15 text-primary border-primary/30"
                    : "bg-surface border-border text-muted-foreground hover:text-foreground"
                )}
              >
                {inspectorOpen ? <PanelRightClose className="size-3.5" /> : <PanelRightOpen className="size-3.5" />}
                <span className="hidden sm:inline">{inspectorTitle}</span>
              </button>
            )}
          </div>
        </div>

        {/* Body + inspector */}
        <div className="flex-1 flex min-w-0 relative">
          <div className="flex-1 min-w-0 overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeId ?? "default"}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="h-full"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Inspector slide-over: inline on xl, overlay on smaller */}
          {inspector && (
            <AnimatePresence>
              {inspectorOpen && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    onClick={() => setInspectorOpen(false)}
                    className="xl:hidden fixed inset-0 z-30 bg-background/60 backdrop-blur-sm"
                  />
                  <motion.aside
                    initial={{ x: 340, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 340, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 320, damping: 34 }}
                    className={cn(
                      "z-40 border-l border-border bg-background/95 backdrop-blur-xl overflow-y-auto",
                      "fixed right-0 top-[6.5rem] bottom-0 w-[340px]",
                      "xl:static xl:top-auto xl:bottom-auto xl:h-auto xl:w-[340px] xl:shrink-0"
                    )}
                  >
                    <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3 border-b border-border bg-background/90 backdrop-blur">
                      <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-mono">{inspectorTitle}</div>
                      <button onClick={() => setInspectorOpen(false)} className="p-1 rounded hover:bg-surface text-muted-foreground">
                        <X className="size-3.5" />
                      </button>
                    </div>
                    <div className="p-5">{inspector}</div>
                  </motion.aside>
                </>
              )}
            </AnimatePresence>
          )}
        </div>
      </section>
    </div>
  );
}

export function ToolbarButton({
  icon: Icon, label, onClick, active,
}: { icon?: ElementType; label: string; onClick?: () => void; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 text-[12px] border transition",
        active
          ? "bg-primary/15 text-primary border-primary/30"
          : "bg-surface border-border text-muted-foreground hover:text-foreground"
      )}
    >
      {Icon && <Icon className="size-3.5" />}
      {label}
    </button>
  );
}

export function ToolbarDivider() {
  return <span className="h-5 w-px bg-border mx-1" />;
}
