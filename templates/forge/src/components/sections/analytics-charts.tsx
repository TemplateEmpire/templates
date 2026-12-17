/* DEMO_CONTENT */
"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, animate } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { TrendingUp, TrendingDown } from "lucide-react";
import { STATUS, CHART } from "@/lib/tokens";

/* ── Count-up ────────────────────────────────────────────────────────── */
function useCountUp(target: number, duration = 1.8, delay = 0) {
  const prefersReduced = useReducedMotion();
  const [val, setVal] = useState(0);
  // Mirror `val` in a ref so the animation effect can read the current
  // value without depending on `val` (which would re-fire on every tick
  // and reset the animation infinitely).
  const valRef = useRef(0);
  useEffect(() => {
    if (prefersReduced) {
      // Snap to target on reduced-motion. When the user toggles reduced-
      // motion from true → false at runtime, `valRef` is already at
      // `target` so the animation re-run below sees a noop animate(target,
      // target), avoiding the "flash back to 0" Copilot flagged.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: snap-to-target on reduced-motion preference change
      setVal(target);
      valRef.current = target;
      return;
    }
    let controls: { stop: () => void } | undefined;
    const t = setTimeout(() => {
      controls = animate(valRef.current, target, {
        duration,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (v) => {
          setVal(v);
          valRef.current = v;
        },
      });
    }, delay * 1000);
    return () => {
      clearTimeout(t);
      controls?.stop();
    };
  }, [target, duration, delay, prefersReduced]);
  return val;
}

/* ── Sparkline with draw animation ──────────────────────────────────── */
export function Sparkline({ data, color = CHART.ember, delay = 0 }: { data: number[]; color?: string; delay?: number }) {
  const prefersReduced = useReducedMotion();
  const gradientId = `sparkline-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const singleValue = data[0] ?? 0;
  const safeData = data.length >= 2 ? data : data.length === 1 ? [singleValue, singleValue] : [0, 0];
  const max = Math.max(...safeData),
    min = Math.min(...safeData);
  const range = max - min || 1;
  const W = 120,
    H = 36,
    P = 3;
  const pts = safeData.map((v, i) => ({
    x: (i / (safeData.length - 1)) * (W - P * 2) + P,
    y: H - P - ((v - min) / range) * (H - P * 2),
  }));
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const firstPoint = pts[0] ?? { x: P, y: H - P };
  const lastPoint = pts.at(-1) ?? firstPoint;
  const area = `${d} L ${lastPoint.x.toFixed(1)} ${H} L ${firstPoint.x.toFixed(1)} ${H} Z`;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="overflow-visible" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {prefersReduced ? (
        <>
          <path d={area} fill={`url(#${gradientId})`} />
          <path d={d} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <motion.path
            d={area}
            fill={`url(#${gradientId})`}
            initial={false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: delay + 0.4 }}
          />
          <motion.path
            d={d}
            fill="none"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.6, delay, ease: "easeOut" }}
          />
        </>
      )}
    </svg>
  );
}

/* ── Stat card ───────────────────────────────────────────────────────── */
export function StatCard({
  label,
  rawValue,
  fmt,
  change,
  positive,
  spark,
  delay = 0,
}: {
  label: string;
  rawValue: number;
  fmt: (v: number) => string;
  change: string;
  positive: boolean;
  spark: number[];
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  const count = useCountUp(rawValue, 1.8, delay + 0.05);
  return (
    <motion.div
      initial={prefersReduced ? false : { y: 18 }}
      animate={prefersReduced ? undefined : { opacity: 1, y: 0 }}
      transition={prefersReduced ? undefined : { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-4"
    >
      {/* Coloured top edge */}
      <motion.div
        className="absolute inset-x-0 top-0 h-px"
        style={{
          backgroundColor: positive ? "var(--stat-positive-edge)" : "var(--stat-negative-edge)",
        }}
        initial={prefersReduced ? false : { scaleX: 0 }}
        animate={prefersReduced ? undefined : { scaleX: 1 }}
        transition={prefersReduced ? undefined : { duration: 0.7, delay: delay + 0.35, ease: [0.22, 1, 0.36, 1] }}
      />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-[var(--text-tertiary)]">{label}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--text-primary)]">{fmt(count)}</p>
          <motion.p
            initial={prefersReduced ? false : { x: -6 }}
            animate={prefersReduced ? undefined : { opacity: 1, x: 0 }}
            transition={prefersReduced ? undefined : { duration: 0.35, delay: delay + 0.65 }}
            className={`mt-1 flex items-center gap-1 text-xs font-medium ${positive ? "text-[var(--status-success)]" : "text-[var(--status-error)]"}`}
          >
            {positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {change} vs last 7d
          </motion.p>
        </div>
        <Sparkline data={spark} color={positive ? STATUS.success : STATUS.error} delay={delay + 0.15} />
      </div>
    </motion.div>
  );
}

/* ── Data constants ──────────────────────────────────────────────────── */
export const HOURLY = [12, 19, 8, 34, 52, 41, 38, 55, 67, 48, 72, 61, 88, 76, 94, 83, 70, 91, 78, 65, 82, 74, 59, 46];
export const LABELS = ["00", "", "", "03", "", "", "06", "", "", "09", "", "", "12", "", "", "15", "", "", "18", "", "", "21", "", "23"];
export const HOURLY_MAX = Math.max(...HOURLY);

export const TOP_ENDPOINTS = [
  {
    path: "POST /v1/events",
    count: "482K",
    pct: 94,
    p95: "28ms",
    color: CHART.ember,
  },
  {
    path: "GET /v1/keys",
    count: "124K",
    pct: 76,
    p95: "14ms",
    color: CHART.ember,
  },
  {
    path: "GET /v1/analytics",
    count: "87K",
    pct: 55,
    p95: "61ms",
    color: CHART.indigo,
  },
  {
    path: "PUT /v1/webhooks/:id",
    count: "43K",
    pct: 32,
    p95: "19ms",
    color: CHART.ember,
  },
  {
    path: "DELETE /v1/keys/:id",
    count: "12K",
    pct: 12,
    p95: "9ms",
    color: CHART.red,
  },
];

export const REGIONS = [
  { name: "US East", pct: 38, color: CHART.ember },
  { name: "EU West", pct: 27, color: CHART.indigo },
  { name: "US West", pct: 18, color: CHART.green },
  { name: "AP SE", pct: 11, color: CHART.amber },
  { name: "Other", pct: 6, color: CHART.muted },
];
