import type { Metadata } from "next";
import { TrendingUp, TrendingDown, BarChart3 } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";

export const metadata: Metadata = {
  title: "Analytics",
  description: "Portfolio performance analytics, market trends, and occupancy data.",
};

const METRICS = [
  { label: "Portfolio value", value: "$14.5M", delta: "+4.2% YoY", trend: "up" as const },
  { label: "Avg. rent/sqft", value: "$3.24", delta: "+8.1% YoY", trend: "up" as const },
  { label: "Avg. days vacant", value: "18", delta: "-3 vs last quarter", trend: "up" as const },
  { label: "Maintenance cost/unit", value: "$412", delta: "+12% vs Q4", trend: "down" as const },
];

const MONTHLY_DATA = [
  { month: "Aug", revenue: 24_600, expenses: 5_800 },
  { month: "Sep", revenue: 25_200, expenses: 6_100 },
  { month: "Oct", revenue: 26_800, expenses: 5_500 },
  { month: "Nov", revenue: 27_400, expenses: 7_200 },
  { month: "Dec", revenue: 27_900, expenses: 6_800 },
  { month: "Jan", revenue: 28_100, expenses: 6_420 },
];

const maxRevenue = Math.max(...MONTHLY_DATA.map((d) => d.revenue));

const OCCUPANCY_BY_TYPE = [
  { type: "Residential", rate: 95, units: 5, color: "var(--brand-accent)" },
  { type: "Commercial", rate: 100, units: 1, color: "var(--chart-2-text)" },
  { type: "Overall", rate: 92, units: 6, color: "var(--status-active-text)" },
];

export default function AnalyticsPage() {
  return (
    <DashboardShell
      heading="Portfolio Analytics"
      description="Performance trends and market insights"
    >
      {/* KPI grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {METRICS.map((m) => (
          <div
            key={m.label}
            className="rounded-2xl border p-4"
            style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
          >
            <p className="text-xs mb-2" style={{ color: "var(--text-tertiary)" }}>{m.label}</p>
            <p className="font-display text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
              {m.value}
            </p>
            <div className="flex items-center gap-1 mt-1">
              {m.trend === "up" ? (
                <TrendingUp size={12} style={{ color: "var(--status-active-text)" }} aria-hidden="true" />
              ) : (
                <TrendingDown size={12} style={{ color: "var(--status-danger-text)" }} aria-hidden="true" />
              )}
              <span className="text-xs" style={{ color: m.trend === "up" ? "var(--status-active-text)" : "var(--status-danger-text)" }}>
                {m.delta}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue chart (SVG bar chart) */}
        <section
          aria-labelledby="revenue-chart-heading"
          className="rounded-2xl border p-6"
          style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
        >
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 size={16} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
            <h2 id="revenue-chart-heading" className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              Revenue vs Expenses (6 months)
            </h2>
          </div>
          <svg viewBox="0 0 400 200" className="w-full" role="img" aria-label="Revenue and expense bar chart">
            {MONTHLY_DATA.map((d, i) => {
              const x = i * 66 + 10;
              const revenueH = (d.revenue / maxRevenue) * 150;
              const expenseH = (d.expenses / maxRevenue) * 150;
              return (
                <g key={d.month}>
                  <rect x={x} y={180 - revenueH} width={24} height={revenueH} rx={4} fill="var(--brand-accent)" />
                  <rect x={x + 28} y={180 - expenseH} width={24} height={expenseH} rx={4} fill="var(--chart-2)" />
                  <text x={x + 13} y={196} textAnchor="middle" className="text-[10px]" fill="var(--text-tertiary)">{d.month}</text>
                </g>
              );
            })}
          </svg>
          <div className="flex items-center gap-4 mt-4 text-xs" style={{ color: "var(--text-tertiary)" }}>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded" style={{ background: "var(--brand-accent)" }} /> Revenue
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded" style={{ background: "var(--chart-2)" }} /> Expenses
            </span>
          </div>
        </section>

        {/* Occupancy by type */}
        <section
          aria-labelledby="occupancy-heading"
          className="rounded-2xl border p-6"
          style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
        >
          <h2 id="occupancy-heading" className="text-sm font-semibold mb-6" style={{ color: "var(--text-primary)" }}>
            Occupancy by Property Type
          </h2>
          <div className="space-y-5">
            {OCCUPANCY_BY_TYPE.map((o) => (
              <div key={o.type}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{o.type}</span>
                  <span className="text-sm font-bold" style={{ color: o.color }}>{o.rate}%</span>
                </div>
                <div
                  className="h-2 rounded-full overflow-hidden"
                  style={{ background: "var(--bg-elevated)" }}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${o.rate}%`, background: o.color }}
                  />
                </div>
                <p className="text-xs mt-1" style={{ color: "var(--text-tertiary)" }}>
                  {o.units} {o.units === 1 ? "unit" : "units"}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
