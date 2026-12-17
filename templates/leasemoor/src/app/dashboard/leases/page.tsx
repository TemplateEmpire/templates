import type { Metadata } from "next";
import { Plus, FileText } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LEASES } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Lease Management",
  description: "Track all lease agreements, expirations, and renewals.",
};

const LEASE_STATUS_VARIANT: Record<string, "success" | "warning" | "muted" | "info"> = {
  active: "success",
  expiring: "warning",
  expired: "muted",
  renewed: "info",
};

export default function LeasesPage() {
  const active = LEASES.filter((l) => l.status === "active").length;
  const expiring = LEASES.filter((l) => l.status === "expiring").length;

  return (
    <DashboardShell
      heading="Lease Management"
      description={`${LEASES.length} leases: ${active} active, ${expiring} expiring soon`}
      actions={
        <Button size="sm">
          <Plus size={14} aria-hidden="true" />
          New lease
        </Button>
      }
    >
      {/* Summary chips */}
      <div className="flex flex-wrap gap-3 mb-6">
        {[
          { label: "Total leases", value: LEASES.length, color: "var(--text-primary)" },
          { label: "Active", value: active, color: "var(--status-active-text)" },
          { label: "Expiring", value: expiring, color: "var(--status-pending-text)" },
          { label: "Monthly income", value: formatCurrency(LEASES.reduce((sum, l) => sum + l.monthlyRent, 0)), color: "var(--brand-accent-text)" },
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

      {/* Lease table */}
      <section
        aria-label="Lease list"
        className="rounded-2xl border overflow-hidden"
        style={{ borderColor: "var(--scrim-white-08)" }}
      >
        <div
          className="hidden sm:grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr] gap-4 px-5 py-3 text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--text-tertiary)", background: "var(--bg-elevated)" }}
        >
          <span>Tenant</span>
          <span>Property</span>
          <span>Rent</span>
          <span>Expires</span>
          <span>Status</span>
        </div>
        {LEASES.map((l, i) => (
          <div
            key={l.id}
            className="grid grid-cols-1 sm:grid-cols-[2fr_1.5fr_1fr_1fr_1fr] gap-2 sm:gap-4 px-5 py-4 items-center"
            style={{
              background: i % 2 === 0 ? "var(--bg-surface)" : "var(--bg-elevated)",
              borderTop: i > 0 ? "1px solid var(--scrim-white-06)" : undefined,
            }}
          >
            <div className="flex items-center gap-2">
              <FileText size={14} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
              <div>
                <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{l.tenantName}</p>
                <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>{l.type}</p>
              </div>
            </div>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{l.propertyAddress}, Unit {l.unit}</p>
            <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{formatCurrency(l.monthlyRent)}</p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{l.endDate}</p>
            <Badge variant={LEASE_STATUS_VARIANT[l.status]} className="capitalize text-xs w-fit">{l.status}</Badge>
          </div>
        ))}
      </section>
    </DashboardShell>
  );
}
