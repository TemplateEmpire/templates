import type { Metadata } from "next";
import { Building2, TrendingUp, DollarSign, Home } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { PROPERTIES } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Property Portfolio",
  description: "Overview of all properties in your portfolio.",
};

const PORTFOLIO_STATS = [
  { label: "Total properties", value: "6", icon: Building2, color: "var(--brand-accent)" },
  { label: "Estimated value", value: "$14.5M", icon: TrendingUp, color: "var(--status-active-text)" },
  { label: "Monthly income", value: "$28.1K", icon: DollarSign, color: "var(--chart-2)" },
  { label: "Occupancy rate", value: "92%", icon: Home, color: "var(--status-pending-text)" },
];

export default function PortfolioPage() {
  return (
    <DashboardShell
      heading="Property Portfolio"
      description="All properties under management"
    >
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {PORTFOLIO_STATS.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="rounded-2xl border p-4"
              style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
            >
              <Icon size={16} className="mb-2" style={{ color: s.color }} aria-hidden="true" />
              <p className="font-display text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
                {s.value}
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Property table */}
      <section
        aria-label="Property list"
        className="rounded-2xl border overflow-hidden"
        style={{ borderColor: "var(--scrim-white-08)" }}
      >
        <div
          className="hidden sm:grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 px-5 py-3 text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--text-tertiary)", background: "var(--bg-elevated)" }}
        >
          <span>Property</span>
          <span>Type</span>
          <span>Status</span>
          <span>Value</span>
          <span>Income/mo</span>
        </div>
        {PROPERTIES.map((p, i) => (
          <div
            key={p.id}
            className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-2 sm:gap-4 px-5 py-4 items-center"
            style={{
              background: i % 2 === 0 ? "var(--bg-surface)" : "var(--bg-elevated)",
              borderTop: i > 0 ? "1px solid var(--scrim-white-06)" : undefined,
            }}
          >
            <div>
              <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{p.title}</p>
              <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>{p.address}, {p.city}</p>
            </div>
            <span className="text-xs capitalize" style={{ color: "var(--text-secondary)" }}>{p.type}</span>
            <Badge
              variant={p.status === "active" ? "success" : p.status === "pending" ? "warning" : p.status === "sold" ? "info" : "muted"}
              className="w-fit capitalize text-xs"
            >
              {p.status}
            </Badge>
            <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
              {formatCurrency(p.price)}
            </span>
            <span className="text-sm" style={{ color: "var(--brand-accent-text)" }}>
              {formatCurrency(Math.round(p.price * 0.004))}
            </span>
          </div>
        ))}
      </section>
    </DashboardShell>
  );
}
