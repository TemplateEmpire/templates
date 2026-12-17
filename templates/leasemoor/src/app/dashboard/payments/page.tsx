import type { Metadata } from "next";
import { DollarSign, Download } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PAYMENTS } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Payments",
  description: "Track rent collection, late fees, and financial transactions.",
};

const STATUS_VARIANT: Record<string, "success" | "warning" | "destructive" | "muted"> = {
  completed: "success",
  pending: "warning",
  failed: "destructive",
  refunded: "muted",
};

const METHOD_LABELS: Record<string, string> = {
  "bank-transfer": "ACH Transfer",
  check: "Check",
  card: "Credit Card",
  cash: "Cash",
};

export default function PaymentsPage() {
  const collected = PAYMENTS.filter((p) => p.status === "completed").reduce((s, p) => s + p.amount, 0);
  const pending = PAYMENTS.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0);
  const failed = PAYMENTS.filter((p) => p.status === "failed").reduce((s, p) => s + p.amount, 0);

  return (
    <DashboardShell
      heading="Rent Collection & Payments"
      description={`${PAYMENTS.length} transactions this period`}
      actions={
        <Button size="sm" variant="outline">
          <Download size={14} aria-hidden="true" />
          Export CSV
        </Button>
      }
    >
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Collected", value: formatCurrency(collected), color: "var(--status-active-text)" },
          { label: "Pending", value: formatCurrency(pending), color: "var(--status-pending-text)" },
          { label: "Failed", value: formatCurrency(failed), color: "var(--status-danger)" },
          { label: "Collection rate", value: "94%", color: "var(--brand-accent-text)" },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className="rounded-2xl border p-4"
            style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
          >
            <DollarSign size={14} className="mb-2" style={{ color }} aria-hidden="true" />
            <p className="font-display text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{value}</p>
            <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Transaction list */}
      <section
        aria-label="Payment transactions"
        className="rounded-2xl border overflow-hidden"
        style={{ borderColor: "var(--scrim-white-08)" }}
      >
        <div
          className="hidden sm:grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr] gap-4 px-5 py-3 text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--text-tertiary)", background: "var(--bg-elevated)" }}
        >
          <span>Tenant</span>
          <span>Property</span>
          <span>Amount</span>
          <span>Method</span>
          <span>Status</span>
        </div>
        {PAYMENTS.map((p, i) => (
          <div
            key={p.id}
            className="grid grid-cols-1 sm:grid-cols-[2fr_1.5fr_1fr_1fr_1fr] gap-2 sm:gap-4 px-5 py-4 items-center"
            style={{
              background: i % 2 === 0 ? "var(--bg-surface)" : "var(--bg-elevated)",
              borderTop: i > 0 ? "1px solid var(--scrim-white-06)" : undefined,
            }}
          >
            <div>
              <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{p.tenantName}</p>
              <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>{p.date} &middot; {p.type}</p>
            </div>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{p.propertyAddress}</p>
            <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{formatCurrency(p.amount)}</p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{METHOD_LABELS[p.method]}</p>
            <Badge variant={STATUS_VARIANT[p.status]} className="capitalize text-xs w-fit">{p.status}</Badge>
          </div>
        ))}
      </section>
    </DashboardShell>
  );
}
