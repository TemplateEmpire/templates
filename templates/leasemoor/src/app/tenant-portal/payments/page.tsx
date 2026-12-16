import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, DollarSign, CreditCard } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "My Payments",
  description: "View payment history and make rent payments online.",
  alternates: { canonical: "/tenant-portal/payments/" },
};

const PAYMENT_HISTORY = [
  { id: "tp-001", date: "Jan 1, 2025", amount: "$4,200", method: "ACH Transfer", status: "completed" as const },
  { id: "tp-002", date: "Dec 1, 2024", amount: "$4,200", method: "ACH Transfer", status: "completed" as const },
  { id: "tp-003", date: "Nov 1, 2024", amount: "$4,200", method: "ACH Transfer", status: "completed" as const },
  { id: "tp-004", date: "Oct 1, 2024", amount: "$4,200", method: "Credit Card", status: "completed" as const },
  { id: "tp-005", date: "Sep 1, 2024", amount: "$4,200", method: "ACH Transfer", status: "completed" as const },
  { id: "tp-006", date: "Aug 1, 2024", amount: "$4,200", method: "ACH Transfer", status: "completed" as const },
];

export default function TenantPaymentsPage() {
  return (
    <DashboardShell
      heading="My Payments"
      description="Payment history and upcoming charges"
      actions={
        <Link href="/tenant-portal/">
          <Button size="sm" variant="outline">
            <ArrowLeft size={14} aria-hidden="true" />
            Portal
          </Button>
        </Link>
      }
    >
      {/* Payment due card */}
      <section
        className="rounded-2xl border p-6 mb-8"
        style={{
          background: "var(--bg-surface)",
          borderColor: "var(--brand-accent)",
          boxShadow: "0 0 32px var(--brand-accent-glow)",
        }}
      >
        <div className="flex items-center gap-2 mb-2">
          <DollarSign size={16} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Next payment due</h2>
        </div>
        <div className="flex items-end gap-4 mb-4">
          <p className="font-display text-4xl font-bold" style={{ color: "var(--brand-accent-text)" }}>
            $4,200
          </p>
          <p className="text-sm pb-1" style={{ color: "var(--text-secondary)" }}>
            due February 1, 2025
          </p>
        </div>
        <Button>
          <CreditCard size={14} aria-hidden="true" />
          Pay now
        </Button>
      </section>

      {/* Payment history */}
      <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-primary)" }}>
        Payment History
      </h2>
      <section
        aria-label="Payment history"
        className="rounded-2xl border overflow-hidden"
        style={{ borderColor: "var(--scrim-white-08)" }}
      >
        <div
          className="hidden sm:grid grid-cols-4 gap-4 px-5 py-3 text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--text-tertiary)", background: "var(--bg-elevated)" }}
        >
          <span>Date</span>
          <span>Amount</span>
          <span>Method</span>
          <span>Status</span>
        </div>
        {PAYMENT_HISTORY.map((p, i) => (
          <div
            key={p.id}
            className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 px-5 py-4 items-center"
            style={{
              background: i % 2 === 0 ? "var(--bg-surface)" : "var(--bg-elevated)",
              borderTop: i > 0 ? "1px solid var(--scrim-white-06)" : undefined,
            }}
          >
            <p className="text-sm" style={{ color: "var(--text-primary)" }}>{p.date}</p>
            <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{p.amount}</p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{p.method}</p>
            <Badge variant="success" className="w-fit capitalize text-xs">{p.status}</Badge>
          </div>
        ))}
      </section>
    </DashboardShell>
  );
}
