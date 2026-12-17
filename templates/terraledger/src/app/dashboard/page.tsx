"use client";

/* DEMO_CONTENT — This page ships illustrative KPI values, reduction targets,
   and year-over-year numbers. Replace every metric, chart data series, and
   company reference with your real data before publishing. */

import { useRef, useEffect } from "react";
import { motion, useInView, useMotionValue, useTransform, animate } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

import dynamic from "next/dynamic";
import { KpiCard } from "@/components/dashboard/kpi-card";
const EmissionsChart = dynamic(
  () => import("@/components/dashboard/emissions-chart").then((m) => ({ default: m.EmissionsChart })),
  { ssr: false },
);
import { TOP_SOURCES } from "@/lib/emissions-data";
import { Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { DemoNotice } from "@/components/ui/demo-notice";
import { SITE_CONFIG } from "@/config/site";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";

// CUSTOMISE: Replace with your API call — fetch live KPI data per organisation
const KPI_DATA = [
  { title: "Total Emissions",         value: 25808, unit: "tCO₂e", change: -12.4, color: "default" as const },
  { title: "Scope 1: Direct",        value: 3935,  unit: "tCO₂e", change: -8.2,  color: "scope1"  as const },
  { title: "Scope 2: Electricity",   value: 2863,  unit: "tCO₂e", change: -15.1, color: "scope2"  as const },
  { title: "Scope 3: Supply Chain",  value: 19010, unit: "tCO₂e", change: -13.2, color: "scope3"  as const },
];

// Audit log moved to /dashboard/data-pipeline — recent activity is tracked there

/** Carbon countdown: counts from the baseline toward the 2030 reduction target */
function ReductionTarget() {
  const BASELINE = 29_500;   // tCO₂e in 2022 (baseline year)
  const TARGET   = 20_650;   // 30 % reduction target by 2030
  const CURRENT  = 25_808;   // FY 2024 actual

  const pct  = Math.round(((BASELINE - CURRENT) / (BASELINE - TARGET)) * 100);
  const r    = 68;
  const circ = 2 * Math.PI * r;

  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const shouldReduceMotion = useReducedMotion();

  // Animated counter counting down from baseline to current
  const mv = useMotionValue(BASELINE);
  const display = useTransform(mv, (v) => Math.round(v).toLocaleString("en-US"));

  useEffect(() => {
    if (!isInView) return;
    if (shouldReduceMotion) { mv.set(CURRENT); return; }
    const c = animate(mv, CURRENT, { duration: 2.2, ease: "easeOut" });
    return () => c.stop();
  }, [isInView, mv, shouldReduceMotion]);

  const dashoffset = isInView && !shouldReduceMotion ? circ * (1 - pct / 100) : circ;

  return (
    <div
      ref={ref}
      className="relative bg-card border border-border rounded-lg p-6 overflow-hidden h-full"
    >
      {/* Background tracking lines */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(90deg, var(--border) 1px, transparent 1px)', backgroundSize: '20px 100%' }} />
      <h2 className="relative text-[10px] font-mono tracking-widest uppercase text-muted-foreground mb-5">Reduction Progress</h2>
      <div className="relative flex flex-col sm:flex-row items-center gap-8 flex-1">
      {/* Radial progress ring — larger */}
      <div className="shrink-0">
        <svg width={180} height={180} viewBox="0 0 180 180" aria-hidden="true">
          <circle cx={90} cy={90} r={r + 14} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="2 4" />
          <circle cx={90} cy={90} r={r} fill="none" stroke="var(--accent)" strokeWidth={12} />
          <motion.circle
            cx={90} cy={90} r={r}
            fill="none"
            stroke="var(--scope-1)"
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={circ}
            animate={{ strokeDashoffset: dashoffset }}
            transition={{ duration: shouldReduceMotion ? 0 : 1.8, ease: "easeOut" }}
            transform="rotate(-90 90 90)"
          />
          <text x={90} y={82} textAnchor="middle" fontSize="28" fontWeight="700" fill="var(--foreground)" className="tabular-nums">{pct}%</text>
          <text x={90} y={102} textAnchor="middle" fontSize="11" fill="var(--muted-foreground)">of 2030 goal</text>
        </svg>
      </div>

      {/* Text block */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 mb-2">
          <Target className="h-4 w-4 text-[color:var(--scope-1)]" />
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">2030 Reduction Target</p>
        </div>
        <div className="flex items-baseline gap-1.5 mb-2">
          <motion.span className="text-4xl font-mono font-bold text-foreground tabular-nums">
            {display}
          </motion.span>
          <span className="text-sm text-muted-foreground font-mono">tCO₂e</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Current · target is{" "}
          <span className="font-semibold text-[color:var(--positive-text)]">
            {TARGET.toLocaleString("en-US")} tCO₂e
          </span>{" "}
          ({(((BASELINE - TARGET) / BASELINE) * 100).toFixed(0)}% below {BASELINE.toLocaleString("en-US")} baseline)
        </p>
        <div className="mt-4 h-2 rounded-full bg-accent overflow-hidden w-full">
          <motion.div
            className="h-full rounded-full bg-[color:var(--scope-1)]"
            animate={{ width: isInView ? `${pct}%` : "0%" }}
            transition={{ duration: shouldReduceMotion ? 0 : 1.8, ease: "easeOut" }}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          {(BASELINE - CURRENT).toLocaleString("en-US")} tCO₂e reduced · {(CURRENT - TARGET).toLocaleString("en-US")} remaining
        </p>
      </div>
      </div>
    </div>
  );
}

const SCOPE_COLORS: Record<1 | 2 | 3, string> = {
  1: "var(--scope-1)",
  2: "var(--scope-2)",
  3: "var(--scope-3)",
};

const maxSourceValue = Math.max(...TOP_SOURCES.map((s) => s.tco2e));

function TopSourcesBar({ source, index }: { source: typeof TOP_SOURCES[number]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const shouldReduceMotion = useReducedMotion();
  
  // Create stable pseudo-random estimate values for hydration safety
  const seed = source.name.length;
  const estMultiplier = 1 + ((seed % 5) * 0.08 - 0.04);
  const estimateValue = source.tco2e * 1.05 * estMultiplier; // Typical ESG buffer
  
  const targetWidth = `${((source.tco2e / maxSourceValue) * 100).toFixed(1)}%`;
  const estimateWidth = `${Math.min(100, (estimateValue / maxSourceValue) * 100).toFixed(1)}%`;

  return (
    <div ref={ref} className="space-y-1.5 group p-2 -mx-2 hover:bg-surface-2 transition-colors border border-transparent hover:border-border/50 rounded-sm">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1 text-sm">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-4 h-4 border border-border bg-surface-1">
            <span className="w-2 h-2" style={{ backgroundColor: SCOPE_COLORS[source.scope] }} />
          </div>
          <span className="text-foreground font-mono font-medium tracking-tight truncate text-xs">{source.name}</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] sm:text-xs font-mono">
          <div className="flex flex-col items-end">
            <span className="text-muted-foreground">ESTIMATE<span className="invisible sm:visible">D</span></span>
            <span className="text-muted-foreground">{estimateValue.toLocaleString("en-US", { maximumFractionDigits: 0 })} <span className="text-[9px]">tCO₂e</span></span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-foreground tracking-widest opacity-60">ACTUAL</span>
            <span className="font-bold text-foreground tabular-nums">
              {source.tco2e.toLocaleString("en-US")} <span className="text-[9px] text-muted-foreground font-normal">tCO₂e</span>
            </span>
          </div>
        </div>
      </div>

      <div className="relative h-3 w-full bg-surface-3 border border-border/80 overflow-hidden">
        {/* Actual fill */}
        <motion.div
          className="absolute inset-y-0 left-0"
          style={{ backgroundColor: SCOPE_COLORS[source.scope] }}
          initial={{ width: "0%" }}
          animate={{ width: isInView ? targetWidth : "0%" }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.7,
            delay: shouldReduceMotion ? 0 : index * 0.08,
            ease: "easeOut",
          }}
        >
          {/* Internal diagonal pattern — uses foreground token so stripes flip with theme */}
          <div className="absolute inset-0 opacity-[0.15]" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 2px, var(--foreground) 2px, var(--foreground) 4px)'}} />
        </motion.div>
        
        {/* Estimate Vertical Blip */}
        <motion.div 
          className="absolute top-0 bottom-0 w-0.5 bg-foreground z-10"
          style={{ left: estimateWidth, opacity: isInView ? 1 : 0 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: isInView ? 1 : 0 }}
          transition={{ duration: 0.3, delay: 0.6 }}
        />
        
        {/* Guide grid lines underneath */}
        <div className="absolute inset-0 flex justify-between px-0 pointer-events-none opacity-20">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-full w-px bg-foreground" />)}
        </div>
      </div>
    </div>
  );
}

// Bar-width divisor: BASELINE(29_500) / 100 so each unit maps to 1% of baseline width.
const PCT_DIVISOR = 29_500 / 100;

export default function DashboardOverviewPage() {
  return (
    <div className="space-y-6">
      {/* CUSTOMISE: DELETE this <DemoNotice> once your real dashboard data is wired. */}
      <DemoNotice>
        The KPI totals, targets, chart data, and company references on this
        dashboard are illustrative. Wire these to your real data layer before
        publishing. See <code>src/lib/emissions-data.ts</code>.
      </DemoNotice>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {KPI_DATA.map((kpi) => (
          <KpiCard key={kpi.title} {...kpi} />
        ))}
      </div>

      {/* ── Reduction Progress + Waterfall (side by side) ──────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ReductionTarget />

        {/* YoY Emissions Waterfall */}
        <div className="relative bg-card border border-border rounded-lg p-6 flex flex-col">
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(90deg, var(--border) 1px, transparent 1px)', backgroundSize: '20px 100%' }} />
          <h2 className="relative text-[10px] font-mono tracking-widest uppercase text-muted-foreground mb-4">Year-over-Year Change</h2>
          <div className="relative space-y-2.5 flex-1 flex flex-col">
            {/* Baseline */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground w-28 shrink-0">FY 2023 Baseline</span>
              <div className="flex-1 h-6 bg-muted/30 rounded relative overflow-hidden">
                <div className="h-full rounded bg-foreground/20" style={{ width: "100%" }} />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono text-foreground">29,500</span>
              </div>
            </div>
            {/* Reductions */}
            {[
              { label: "Renewable switch", value: -1200, color: "var(--scope-1)" },
              { label: "Fleet electrification", value: -890, color: "var(--scope-1)" },
              { label: "Supplier engagement", value: -1102, color: "var(--scope-3)" },
              { label: "Efficiency gains", value: -500, color: "var(--scope-2)" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-28 shrink-0">{item.label}</span>
                <div className="flex-1 h-6 rounded relative overflow-hidden">
                  <div className="h-full rounded" style={{ width: `${Math.abs(item.value) / PCT_DIVISOR}%`, backgroundColor: item.color, opacity: 0.7 }} />
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-mono text-foreground">{item.value.toLocaleString("en-US")}</span>
                </div>
              </div>
            ))}
            {/* Current */}
            <div className="flex items-center gap-3 border-t border-border pt-3">
              <span className="text-xs font-medium text-foreground w-28 shrink-0">FY 2024 Actual</span>
              <div className="flex-1 h-6 bg-muted/30 rounded relative overflow-hidden">
                <div className="h-full rounded" style={{ width: `${25808 / PCT_DIVISOR}%`, backgroundColor: "var(--scope-1)", opacity: 0.3 }} />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold text-foreground">25,808</span>
              </div>
              <span className="text-xs font-mono font-bold text-[color:var(--scope-1)] shrink-0">↓12.5%</span>
            </div>

            {/* Summary stats */}
            <div className="mt-auto pt-4 border-t border-border grid grid-cols-3 gap-4">
              <div>
                <p className="text-[10px] text-muted-foreground">Total reduced</p>
                <p className="font-mono text-sm font-bold text-[color:var(--scope-1)]">3,692 tCO₂e</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">Biggest driver</p>
                <p className="font-mono text-sm font-bold text-foreground">Renewables</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">On track for</p>
                <p className="font-mono text-sm font-bold text-[color:var(--scope-1)]">2030 target</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Emissions chart */}
      <div className="relative bg-card border border-border rounded-lg p-5">
        {/* Background tracking lines */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(90deg, var(--border) 1px, transparent 1px)', backgroundSize: '20px 100%' }} />
        <div className="mb-4">
          <h2 className="text-[10px] font-mono tracking-widest uppercase text-muted-foreground mb-1">Emissions Trend</h2>
          <p className="text-sm font-semibold text-foreground">Monthly Emissions Trend</p>
          <p className="text-xs text-muted-foreground mt-0.5">Jan – Dec 2024 · Scope 1, 2 &amp; 3 stacked</p>
        </div>
        <div className="flex items-center gap-4 mb-4 text-xs text-muted-foreground">
          {(["Scope 1", "Scope 2", "Scope 3"] as const).map((label, i) => (
            <span key={label} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: `var(--scope-${i + 1})` }}
              />
              {label}
            </span>
          ))}
        </div>
        <EmissionsChart />
      </div>

      {/* ── Top Emission Sources (full width) ────────────────────────── */}
      <div className="relative bg-card border border-border rounded-lg p-6">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(90deg, var(--border) 1px, transparent 1px)', backgroundSize: '20px 100%' }} />
        <h2 className="relative text-[10px] font-mono tracking-widest uppercase text-muted-foreground mb-5">Top Emission Sources</h2>
        <div className="relative space-y-4">
          {TOP_SOURCES.map((source, i) => (
            <TopSourcesBar key={source.name} source={source} index={i} />
          ))}
        </div>
      </div>

      {/* ── Industry Benchmark ─────────────────────────────────────────── */}
      <div className="relative bg-card border border-border rounded-lg p-6">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(90deg, var(--border) 1px, transparent 1px)', backgroundSize: '20px 100%' }} />
        <h2 className="relative text-[10px] font-mono tracking-widest uppercase text-muted-foreground mb-5">Industry Benchmark: Manufacturing Sector</h2>
        <div className="relative space-y-4">
          {[
            { label: "Your emissions intensity", value: 21.5, unit: "tCO₂e / $M revenue", pct: 43, color: "var(--scope-1)", isBenchmark: false },
            { label: "Industry average", value: 38.2, unit: "tCO₂e / $M revenue", pct: 76, color: "var(--border)", isBenchmark: true },
            { label: "Industry best-in-class", value: 12.8, unit: "tCO₂e / $M revenue", pct: 26, color: "var(--scope-2)", isBenchmark: true },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={cn("text-xs", item.isBenchmark ? "text-muted-foreground" : "text-foreground font-medium")}>{item.label}</span>
                <span className="text-xs font-mono tabular-nums text-foreground">{item.value} <span className="text-muted-foreground">{item.unit}</span></span>
              </div>
              <div className="h-2 bg-muted/30 rounded-full overflow-hidden">
                <div className={cn("h-full rounded-full", item.isBenchmark ? "opacity-40" : "")} style={{ width: `${item.pct}%`, backgroundColor: item.color }} />
              </div>
            </div>
          ))}
          <p className="text-[10px] text-muted-foreground pt-2 border-t border-border">
            Your emissions intensity is <span className="font-semibold text-[color:var(--scope-1)]">44% below</span> the industry average. Source: {SITE_CONFIG.name} Sector Benchmark, FY 2024.
          </p>
        </div>
      </div>

      <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
    </div>
  );
}
