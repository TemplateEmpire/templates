"use client";

import { Users, UserPlus, CalendarDays, BarChart3, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Counter } from "@/components/ui/counter";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  Users,
  UserPlus,
  CalendarDays,
  BarChart3,
};

interface KpiCardProps {
  label: string;
  value: string | number;
  sub?: string;
  trend?: "up" | "down" | "flat";
  trendLabel?: string;
  icon?: string;
  accentColor?: string;
}

export function KpiCard({
  label,
  value,
  sub,
  trend,
  trendLabel,
  icon: iconName,
  accentColor = "var(--brand-rose)",
}: KpiCardProps) {
  const TrendIcon =
    trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  const Icon = iconName ? ICON_MAP[iconName] : undefined;
  const numericValue = typeof value === "number" ? value : null;

  return (
    <div className="panel p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wider text-(--text-tertiary)">
          {label}
        </p>
        {Icon && (
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ background: `color-mix(in oklch, ${accentColor} 12%, transparent)` }}
            aria-hidden="true"
          >
            <Icon
              className="h-4 w-4"
              style={{ color: accentColor }}
            />
          </span>
        )}
      </div>

      <div>
        <p
          className="font-bold text-(--text-primary) leading-none"
          style={{ fontSize: "var(--step-3)" }}
        >
          {numericValue !== null ? (
            <Counter value={numericValue} duration={1000} />
          ) : (
            value
          )}
        </p>
        {sub && (
          <p className="text-xs text-(--text-secondary) mt-1">{sub}</p>
        )}
      </div>

      {trend && trendLabel && (
        <div
          className={cn(
            "flex items-center gap-1 text-xs font-medium",
            trend === "up" && "trend-up",
            trend === "down" && "trend-down",
            trend === "flat" && "text-(--text-tertiary)"
          )}
        >
          <TrendIcon className="h-3 w-3" aria-hidden="true" />
          {trendLabel}
        </div>
      )}
    </div>
  );
}
