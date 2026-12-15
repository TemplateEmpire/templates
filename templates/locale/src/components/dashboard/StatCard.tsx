/* StatCard — KPI tile used on /dashboard, /dashboard/analytics, and the
 * /dashboard/properties + /dashboard/channels overview rows. Composes the
 * AnimatedCounter for numeric values and renders an optional trend chip
 * (delta vs prior period, with arrow + colour).
 */
"use client";

import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { AnimatedCounter } from "./AnimatedCounter";
import { cn } from "@/lib/utils";

interface StatCardProps {
  /** Eyebrow / category label (e.g. "Tonight", "MTD"). */
  label: string;
  /** Primary numeric value. Animated via <AnimatedCounter>. */
  value: number;
  /** Decimal places for `value`. Default 0. */
  decimals?: number;
  /** String before the value (e.g. "$"). */
  prefix?: string;
  /** String after the value (e.g. "%", " hrs", "+"). */
  suffix?: string;
  /** Optional sub-line under the main value. */
  sub?: string;
  /** Optional trend chip — pct delta vs prior period. */
  trend?: {
    /** Percentage change. Positive renders up-arrow, negative down-arrow. */
    deltaPct: number;
    /** Whether positive = "good" (default) or "bad" (e.g. for response time). */
    positiveIsGood?: boolean;
  };
  /** Optional icon component (lucide). */
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  className?: string;
}

function TrendChip({
  deltaPct,
  positiveIsGood = true,
}: {
  deltaPct: number;
  positiveIsGood?: boolean;
}) {
  const colour = resolveTrendColour({ deltaPct, positiveIsGood });
  const isUp = deltaPct > 0.05;
  const isDown = deltaPct < -0.05;
  return (
    <span
      className="flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold"
      style={{
        color: colour,
        background: `color-mix(in srgb, ${colour} 12%, transparent)`,
      }}
    >
      {isUp ? (
        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
      ) : isDown ? (
        <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
      ) : (
        <Minus className="h-3 w-3" aria-hidden="true" />
      )}
      {Math.abs(deltaPct).toFixed(1)}%
    </span>
  );
}

export function StatCard({
  label,
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  sub,
  trend,
  icon: Icon,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-5 transition-colors",
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
          {label}
        </p>
        {Icon && (
          <Icon
            className="h-4 w-4 text-[var(--text-tertiary)]"
            aria-hidden={true}
          />
        )}
      </div>

      <div className="flex items-baseline gap-2">
        <AnimatedCounter
          value={value}
          decimals={decimals}
          prefix={prefix}
          suffix={suffix}
          className="font-display text-3xl font-normal tabular-nums text-[var(--text-primary)] md:text-4xl"
        />
        {trend && (
          <TrendChip deltaPct={trend.deltaPct} positiveIsGood={trend.positiveIsGood} />
        )}
      </div>

      {sub && (
        <p className="mt-1 text-xs text-[var(--text-tertiary)]">{sub}</p>
      )}
    </div>
  );
}

function resolveTrendColour({
  deltaPct,
  positiveIsGood = true,
}: {
  deltaPct: number;
  positiveIsGood?: boolean;
}): string {
  if (Math.abs(deltaPct) <= 0.05) return "var(--text-tertiary)";
  const goodDirection = positiveIsGood ? deltaPct > 0 : deltaPct < 0;
  return goodDirection ? "var(--severity-success)" : "var(--severity-error)";
}
