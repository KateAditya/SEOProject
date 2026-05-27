import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

export function ScoreRing({ score, size = 120, stroke = 8, label }: { score: number; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = useMotionValue(0);
  const display = useTransform(v, (n) => Math.round(n).toString());
  const dash = useTransform(v, (n) => `${(n / 100) * c} ${c}`);

  useEffect(() => {
    const controls = animate(v, score, { duration: 1.4, ease: [0.16, 1, 0.3, 1] });
    return controls.stop;
  }, [score, v]);

  const color = score >= 85 ? "var(--success)" : score >= 70 ? "var(--warning)" : "var(--destructive)";

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--border)" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          style={{ strokeDasharray: dash, filter: `drop-shadow(0 0 8px ${color})` }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <motion.div className="text-3xl font-semibold font-mono tracking-tight tabular-nums">{display}</motion.div>
          {label && <div className="text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5">{label}</div>}
        </div>
      </div>
    </div>
  );
}

export function CountUp({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const v = useMotionValue(0);
  const display = useTransform(v, (n) => prefix + Math.round(n).toLocaleString() + suffix);
  useEffect(() => { const c = animate(v, value, { duration: 1.6, ease: [0.16, 1, 0.3, 1] }); return c.stop; }, [value, v]);
  return <motion.span>{display}</motion.span>;
}

export function GlassCard({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("glass rounded-xl", className)} {...rest}>
      {children}
    </div>
  );
}

export function SeverityBadge({ severity }: { severity: "critical" | "warning" | "info" | "success" }) {
  const map = {
    critical: "bg-destructive/15 text-destructive border-destructive/30",
    warning: "bg-warning/15 text-warning border-warning/30",
    info: "bg-info/15 text-info border-info/30",
    success: "bg-success/15 text-success border-success/30",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-wider rounded border", map[severity])}>
      <span className="size-1 rounded-full bg-current" /> {severity}
    </span>
  );
}

export function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="visible"
      variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } } }}
    >
      {children}
    </motion.div>
  );
}
