import type { Metadata } from "next";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { HEADCOUNT } from "@/lib/mock-data";

export const metadata: Metadata = { title: "Reports & Analytics" };

const DEPARTMENT_BREAKDOWN = [
  { name: "Engineering", count: 16, pct: 32 },
  { name: "Sales", count: 8, pct: 16 },
  { name: "Marketing", count: 6, pct: 12 },
  { name: "Design", count: 5, pct: 10 },
  { name: "Product", count: 5, pct: 10 },
  { name: "HR", count: 4, pct: 8 },
  { name: "Finance", count: 4, pct: 8 },
  { name: "Legal", count: 2, pct: 4 },
];

const ATTRITION_DATA = [
  { month: "Oct 2025", rate: 2.1 },
  { month: "Nov 2025", rate: 1.8 },
  { month: "Dec 2025", rate: 2.4 },
  { month: "Jan 2026", rate: 1.5 },
  { month: "Feb 2026", rate: 1.2 },
  { month: "Mar 2026", rate: 1.0 },
];

const KPIS = [
  { label: "Headcount", value: HEADCOUNT, sub: "active employees", trend: "up" as const, trendLabel: "+3 this quarter", icon: "Users" },
  { label: "Avg. tenure", value: "2.4y", sub: "across all depts", trend: "up" as const, trendLabel: "+0.3y vs last year", icon: "Clock" },
  { label: "Attrition rate", value: "1.0%", sub: "March 2026", trend: "up" as const, trendLabel: "down from 2.1%", icon: "TrendingDown", accentColor: "var(--status-active)" },
  { label: "eNPS score", value: 72, sub: "last survey", trend: "up" as const, trendLabel: "+8 vs Q4 2025", icon: "Heart", accentColor: "var(--brand-coral)" },
];

export default function ReportsPage() {
  return (
    <div className="p-6 max-w-5xl">
      <div className="mb-8">
        <h1
          className="font-bold text-(--text-primary)"
          style={{ fontSize: "var(--step-3)" }}
        >
          Reports & Analytics
        </h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          People analytics, department breakdowns, and workforce trends.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 mb-8">
        {KPIS.map((kpi) => (
          <KpiCard key={kpi.label} {...kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Department breakdown */}
        <section className="panel p-5" aria-labelledby="dept-heading">
          <h2
            id="dept-heading"
            className="text-sm font-semibold text-(--text-primary) mb-4"
          >
            Headcount by Department
          </h2>
          <div className="space-y-3">
            {DEPARTMENT_BREAKDOWN.map((dept) => (
              <div key={dept.name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-(--text-secondary)">
                    {dept.name}
                  </span>
                  <span className="text-xs text-(--text-tertiary) tabular-nums">
                    {dept.count} ({dept.pct}%)
                  </span>
                </div>
                <div
                  className="h-2 rounded-full bg-(--bg-elevated) overflow-hidden"
                  role="progressbar"
                  aria-label={`${dept.name}: ${dept.pct}% of headcount`}
                  aria-valuenow={dept.pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-(--brand-rose) bar-animate"
                    style={{ width: `${dept.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Attrition trend */}
        <section className="panel p-5" aria-labelledby="attrition-heading">
          <h2
            id="attrition-heading"
            className="text-sm font-semibold text-(--text-primary) mb-4"
          >
            Attrition Rate Trend
          </h2>
          <div className="space-y-3">
            {ATTRITION_DATA.map((item) => (
              <div key={item.month}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-(--text-secondary)">
                    {item.month}
                  </span>
                  <span className="text-xs font-medium text-(--text-primary) tabular-nums">
                    {item.rate}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-(--bg-elevated) overflow-hidden">
                  <div
                    className="h-full rounded-full bar-animate"
                    style={{
                      width: `${(item.rate / 3) * 100}%`,
                      background:
                        item.rate <= 1.5
                          ? "var(--status-active)"
                          : item.rate <= 2.0
                          ? "var(--status-away)"
                          : "var(--status-error)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-(--text-tertiary)">
            Industry benchmark: 1.5 - 2.0% monthly
          </p>
        </section>
      </div>
    </div>
  );
}
