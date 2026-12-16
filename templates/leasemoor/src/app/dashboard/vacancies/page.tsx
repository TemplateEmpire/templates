import type { Metadata } from "next";
import { Home, Bed, Bath, Ruler } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { VACANCIES } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Vacancy Tracking",
  description: "Monitor vacant units, turnover status, and listing performance.",
};

const STATUS_VARIANT: Record<string, "warning" | "success" | "info"> = {
  available: "success",
  "pending-turnover": "warning",
  "under-renovation": "info",
};

export default function VacanciesPage() {
  return (
    <DashboardShell
      heading="Vacancy Tracking"
      description={`${VACANCIES.length} vacant units across your portfolio`}
    >
      {/* Summary */}
      <div className="flex flex-wrap gap-3 mb-8">
        {[
          { label: "Total vacant", value: VACANCIES.length, color: "var(--text-primary)" },
          { label: "Available now", value: VACANCIES.filter((v) => v.status === "available").length, color: "var(--status-active-text)" },
          { label: "Potential income", value: formatCurrency(VACANCIES.reduce((s, v) => s + v.monthlyRent, 0)) + "/mo", color: "var(--brand-accent-text)" },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className="flex items-center gap-2 rounded-xl border px-4 py-2"
            style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
          >
            <span className="font-display text-xl font-bold" style={{ color }}>{value}</span>
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Vacancy cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {VACANCIES.map((v) => (
          <div
            key={v.id}
            className="rounded-2xl border p-5"
            style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
          >
            <div className="flex items-center justify-between mb-3">
              <Home size={16} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
              <Badge variant={STATUS_VARIANT[v.status]} className="capitalize text-xs">
                {v.status.replace("-", " ")}
              </Badge>
            </div>
            <h3 className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
              {v.propertyAddress}, Unit {v.unit}
            </h3>
            <p className="text-xs mb-3" style={{ color: "var(--text-tertiary)" }}>
              Available: {v.availableDate} &middot; {v.daysVacant > 0 ? `${v.daysVacant} days vacant` : "Not yet vacant"}
            </p>
            <p className="font-display text-xl font-bold mb-3" style={{ color: "var(--brand-accent-text)" }}>
              {formatCurrency(v.monthlyRent)}/mo
            </p>
            <div className="flex items-center gap-4 text-xs" style={{ color: "var(--text-secondary)" }}>
              <span className="flex items-center gap-1"><Bed size={12} /> {v.bedrooms} bd</span>
              <span className="flex items-center gap-1"><Bath size={12} /> {v.bathrooms} ba</span>
              <span className="flex items-center gap-1"><Ruler size={12} /> {v.sqft.toLocaleString("en-US")} sqft</span>
            </div>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
