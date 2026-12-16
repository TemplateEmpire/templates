"use client";

import { useEffect, useState } from "react";
import { motion, animate } from "motion/react";
import { TrendingUp, TrendingDown } from "lucide-react";
export { MONTHLY_SPEND, MONTHLY_MAX, ALLOCATION, TOP_VENDORS, TEAM_SPEND } from "./analytics-data";

/* ── Count-up hook ──────────────────────────────────────────────── */

function useCountUp(target: number, duration = 1.8, delay = 0) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let controls: { stop: () => void } | undefined;
    const t = setTimeout(() => {
      controls = animate(0, target, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: setVal });
    }, delay * 1000);
    return () => { clearTimeout(t); controls?.stop(); };
  }, [target, duration, delay]);
  return val;
}

/* ── Circular gauge (replaces sparkline) ────────────────────────── */

export function CircularGauge({ value, max, color, delay = 0 }: {
  value: number; max: number; color: string; delay?: number;
}) {
  const r = 20, cx = 24, cy = 24, C = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);
  return (
    <svg width={48} height={48} viewBox="0 0 48 48" className="shrink-0">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--muted)" strokeWidth={3.5} opacity={0.3} />
      <motion.circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={3.5}
        strokeLinecap="round" strokeDasharray={C}
        initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - pct) }}
        transition={{ duration: 1.4, delay, ease: [0.22, 1, 0.36, 1] }}
        style={{ transform: "rotate(-90deg)", transformOrigin: "center" }} />
      <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle"
        fontSize="10" fontWeight="600" fill="var(--foreground)" className="tabular-nums">
        {Math.round(pct * 100)}
      </text>
    </svg>
  );
}

/* ── Stat card with circular gauge ──────────────────────────────── */

export function StatCard({ label, rawValue, fmt, change, positive, gauge, delay = 0 }: {
  label: string; rawValue: number; fmt: (v: number) => string;
  change: string; positive: boolean; gauge: { value: number; max: number }; delay?: number;
}) {
  const count = useCountUp(rawValue, 1.8, delay + 0.05);
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-xl border border-border bg-card p-4"
    >
      <motion.div className="absolute inset-x-0 top-0 h-px origin-left"
        style={{ backgroundColor: positive ? "var(--credit)" : "var(--debit)" }}
        initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
        transition={{ duration: 0.7, delay: delay + 0.35, ease: [0.22, 1, 0.36, 1] }} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{fmt(count)}</p>
          <motion.p initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: delay + 0.65 }}
            className={`mt-1 flex items-center gap-1 text-xs font-medium ${positive ? "text-[var(--credit)]" : "text-[var(--debit)]"}`}>
            {positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {change}
          </motion.p>
        </div>
        <CircularGauge value={gauge.value} max={gauge.max}
          color={positive ? "var(--credit)" : "var(--debit)"} delay={delay + 0.2} />
      </div>
    </motion.div>
  );
}

