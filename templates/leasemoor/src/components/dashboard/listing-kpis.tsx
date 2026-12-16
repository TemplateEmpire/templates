import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string;
  delta: string;
  trend?: "up" | "down" | "neutral";
  icon: LucideIcon;
  accentColor?: string;
}

export default function ListingKpis({ kpis }: { kpis: KpiCardProps[] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        const TrendIcon = kpi.trend === "up" ? TrendingUp : kpi.trend === "down" ? TrendingDown : Minus;
        const trendColor =
          kpi.trend === "up"
            ? "var(--status-active-text)"
            : kpi.trend === "down"
              ? "var(--status-danger-text)"
              : "var(--text-tertiary)";

        return (
          <div
            key={kpi.label}
            className="rounded-2xl border p-5"
            style={{
              background: "var(--bg-surface)",
              borderColor: "var(--scrim-white-08)",
            }}
          >
            <div className="flex items-start justify-between gap-2 mb-4">
              <p className="text-xs leading-snug" style={{ color: "var(--text-secondary)" }}>
                {kpi.label}
              </p>
              <div
                className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  background: kpi.accentColor ? `${kpi.accentColor}18` : "var(--bg-elevated)",
                  color: kpi.accentColor ?? "var(--brand-accent)",
                }}
              >
                <Icon size={15} strokeWidth={2} aria-hidden="true" />
              </div>
            </div>

            <p
              className="font-display text-2xl font-bold leading-none"
              style={{ color: "var(--text-primary)" }}
            >
              {kpi.value}
            </p>

            <div className="flex items-center gap-1 mt-2">
              <TrendIcon size={12} style={{ color: trendColor }} aria-hidden="true" />
              <p className="text-xs" style={{ color: trendColor }}>
                {kpi.delta}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export type { KpiCardProps };
