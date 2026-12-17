"use client";

import { memo, type ElementType } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { useCountUp } from "@/hooks/use-count-up";
import { Sparkline } from "@/components/ui/sparkline";
import { cn } from "@/lib/utils";

/*
 * StatCard — ops dashboard KPI tile.
 *
 * - Animated top accent bar (grow-width keyframe, staggered by `delay`)
 * - Icon in tinted square with matching border
 * - Count-up big number (mono, tabular-nums)
 * - Sparkline right-aligned
 * - Trend pill with direction-coloured arrow
 */

export type StatAccent = "blue" | "orange" | "red" | "green";

const ACCENTS: Record<
  StatAccent,
  {
    bar: string;
    iconBg: string;
    iconBorder: string;
    iconText: string;
    sparkColor: string;
  }
> = {
  blue: {
    bar: "bg-[var(--accent)]",
    iconBg: "bg-[var(--accent-subtle)]",
    iconBorder: "border-[var(--accent)]/30",
    iconText: "text-[var(--accent-text)]",
    sparkColor: "accent",
  },
  orange: {
    bar: "bg-[var(--alert-warning)]",
    iconBg: "bg-[var(--status-delayed-bg)]",
    iconBorder: "border-[var(--alert-warning)]/30",
    iconText: "text-[var(--status-delayed-text)]",
    sparkColor: "alert-warning",
  },
  red: {
    bar: "bg-[var(--status-failed-text)]",
    iconBg: "bg-[var(--status-failed-bg)]",
    iconBorder: "border-[var(--status-failed-text)]/30",
    iconText: "text-[var(--status-failed-text)]",
    sparkColor: "status-failed-text",
  },
  green: {
    bar: "bg-[var(--status-delivered-text)]",
    iconBg: "bg-[var(--status-delivered-bg)]",
    iconBorder: "border-[var(--status-delivered-text)]/30",
    iconText: "text-[var(--status-delivered-text)]",
    sparkColor: "status-delivered-text",
  },
};

interface StatCardProps {
  label: string;
  numericValue: number;
  displayPrefix?: string;
  displaySuffix?: string;
  delta?: string;
  deltaDir?: "up" | "down";
  /** "up-good" means a rising trend is desirable (e.g. on-time rate).
   *  "up-bad" means a rising trend is bad (e.g. late deliveries). */
  deltaSemantic?: "up-good" | "up-bad";
  icon: ElementType;
  accent?: StatAccent;
  sparkData?: number[];
  /** Stagger entrance animation in seconds (0–0.6 typical). */
  delay?: number;
  className?: string;
  /** Format with locale (commas). Default true. */
  useLocale?: boolean;
  /** Compact mode for dense dashboards — reduces padding + font size. */
  compact?: boolean;
}

export const StatCard = memo(function StatCard({
  label,
  numericValue,
  displayPrefix = "",
  displaySuffix = "",
  delta,
  deltaDir,
  deltaSemantic = "up-good",
  icon: Icon,
  accent = "blue",
  sparkData,
  delay = 0,
  className,
  useLocale = true,
  compact = false,
}: StatCardProps) {
  const tokens = ACCENTS[accent];
  const { ref, formattedValue } = useCountUp({
    end: numericValue,
    duration: 1400,
    prefix: displayPrefix,
    suffix: displaySuffix,
    useLocale,
  });

  // Reverse semantics: "up-bad" means a down arrow is good (green).
  const deltaPositive =
    deltaDir === "up"
      ? deltaSemantic === "up-good"
      : deltaSemantic === "up-bad";
  const DeltaIcon = deltaDir === "up" ? TrendingUp : TrendingDown;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-default)]",
        compact ? "p-4" : "p-5",
        className,
      )}
    >
      {/* Animated top accent bar — grows from left on mount.
          Keyframe `statcard-grow` defined in globals.css. */}
      <div
        className={cn(
          "motif-statcard-bar absolute left-0 top-0 h-0.5",
          tokens.bar,
        )}
        style={{
          animation: `statcard-grow 0.8s ${delay + 0.2}s cubic-bezier(0.22, 1, 0.36, 1) both`,
          width: "100%",
          transformOrigin: "left",
        }}
      />

      <div className="mb-3 flex items-start justify-between">
        <div
          className={cn(
            "flex items-center justify-center rounded-lg border",
            compact ? "size-8" : "size-9",
            tokens.iconBg,
            tokens.iconBorder,
          )}
        >
          <Icon
            className={cn(compact ? "size-3.5" : "size-4", tokens.iconText)}
            aria-hidden="true"
          />
        </div>
        {sparkData && sparkData.length >= 2 ? (
          <Sparkline
            data={sparkData}
            color={tokens.sparkColor}
            width={compact ? 64 : 80}
            height={compact ? 24 : 28}
            ariaLabel={`${label} trend`}
          />
        ) : null}
      </div>

      <div
        ref={ref}
        className={cn(
          "font-mono font-bold tabular-nums text-[var(--text-primary)]",
          compact ? "text-xl" : "text-2xl",
        )}
      >
        {formattedValue}
      </div>

      <div className="mt-1 flex items-center justify-between">
        <span className="text-xs text-[var(--text-tertiary)]">{label}</span>
        {delta && deltaDir ? (
          <span
            className={cn(
              "flex items-center gap-0.5 font-mono text-xs",
              deltaPositive
                ? "text-[var(--status-delivered-text)]"
                : "text-[var(--status-failed-text)]",
            )}
          >
            <DeltaIcon className="size-3" aria-hidden="true" />
            {delta}
          </span>
        ) : null}
      </div>

    </div>
  );
});
