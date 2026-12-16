import type { Metadata } from "next";
import { Download, BarChart3, TrendingUp, DollarSign, PieChart } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Financial Reports",
  description: "Income statements, expense tracking, and cash flow analysis.",
};

const REPORTS = [
  {
    title: "Monthly Income Statement",
    description: "Revenue, expenses, and net operating income for the current month.",
    period: "January 2025",
    icon: DollarSign,
    metrics: [
      { label: "Gross rent", value: "$28,100" },
      { label: "Operating expenses", value: "$6,420" },
      { label: "NOI", value: "$21,680" },
    ],
  },
  {
    title: "Expense Breakdown",
    description: "Category-level expense report across all properties.",
    period: "January 2025",
    icon: PieChart,
    metrics: [
      { label: "Maintenance", value: "$2,475" },
      { label: "Insurance", value: "$1,850" },
      { label: "Property tax", value: "$2,095" },
    ],
  },
  {
    title: "Cash Flow Analysis",
    description: "Net cash flow after mortgage payments and reserves.",
    period: "January 2025",
    icon: TrendingUp,
    metrics: [
      { label: "Income", value: "$28,100" },
      { label: "Total outflow", value: "$18,340" },
      { label: "Net cash flow", value: "$9,760" },
    ],
  },
  {
    title: "Year-to-Date Summary",
    description: "Cumulative performance across all properties since January 1.",
    period: "YTD 2025",
    icon: BarChart3,
    metrics: [
      { label: "Total revenue", value: "$28,100" },
      { label: "Total expenses", value: "$6,420" },
      { label: "Net profit", value: "$21,680" },
    ],
  },
];

export default function ReportsPage() {
  return (
    <DashboardShell
      heading="Financial Reports"
      description="Income, expenses, and cash flow analysis"
      actions={
        <Button size="sm" variant="outline">
          <Download size={14} aria-hidden="true" />
          Export all
        </Button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {REPORTS.map((r) => {
          const Icon = r.icon;
          return (
            <div
              key={r.title}
              className="rounded-2xl border p-6"
              style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Icon size={16} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
                  <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                    {r.title}
                  </h3>
                </div>
                <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>{r.period}</span>
              </div>
              <p className="text-sm mb-5" style={{ color: "var(--text-secondary)" }}>
                {r.description}
              </p>
              <div className="space-y-2">
                {r.metrics.map((m) => (
                  <div key={m.label} className="flex items-center justify-between">
                    <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>{m.label}</span>
                    <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{m.value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 pt-4 border-t" style={{ borderColor: "var(--scrim-white-06)" }}>
                <Button size="sm" variant="outline" className="w-full">
                  <Download size={14} aria-hidden="true" />
                  Download report
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </DashboardShell>
  );
}
