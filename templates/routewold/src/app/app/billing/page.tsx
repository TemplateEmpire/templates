import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CreditCard, Download, FileText } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { UsageStrip } from "./usage-strip";

/*
 * Billing & Subscription.
 *
 * Covers the four tables-stakes surfaces for a SaaS ops dashboard:
 * 1. Current plan card (seat count, renewal, upgrade path)
 * 2. Usage-to-date (vehicles × days, route-optimisations, SMS burst)
 * 3. Invoice history table
 * 4. Payment method + billing contact
 *
 * All data is DEMO_CONTENT. Developers wire to their payment provider by
 * replacing the constants below with server-fetched values.
 */

export const metadata: Metadata = {
  title: "Billing",
  description: "Manage your subscription, usage, and invoices.",
};

const INVOICES = [
  { id: "INV-2026-0042", date: "01 Apr 2026", amount: "£2,840.00", status: "paid" },
  { id: "INV-2026-0039", date: "01 Mar 2026", amount: "£2,720.00", status: "paid" },
  { id: "INV-2026-0035", date: "01 Feb 2026", amount: "£2,640.00", status: "paid" },
  { id: "INV-2026-0031", date: "01 Jan 2026", amount: "£2,480.00", status: "paid" },
  { id: "INV-2025-0342", date: "01 Dec 2025", amount: "£2,400.00", status: "paid" },
] as const;

export default function BillingPage() {
  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title="Billing"
        description="Subscription, usage, and invoices."
      />

      {/* ── Current plan ──────────────────────────────────────────── */}
      <section
        aria-labelledby="current-plan"
        className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Badge variant="blue">Growth plan</Badge>
              <Badge variant="outline">Annual · saves 20%</Badge>
            </div>
            <h2
              id="current-plan"
              className="font-bold tracking-[-0.02em] text-[var(--text-primary)]"
              style={{ fontSize: "var(--fs-2xl)" }}
            >
              £2,840<span className="text-base font-normal text-[var(--text-tertiary)]"> / month</span>
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              122 vehicles × £23.28/mo · renews{" "}
              <span className="font-medium text-[var(--text-primary)]">01 May 2027</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link href="/pricing/">
                View plans <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild>
              <Link href="/contact/">Upgrade to Scale</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Usage strip ───────────────────────────────────────────── */}
      <UsageStrip />

      {/* ── Plan quota progress ────────────────────────────────────── */}
      <section
        aria-label="Plan quotas"
        className="grid gap-5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 md:grid-cols-3"
      >
        {[
          { label: "Vehicle seats", used: 122, cap: 150, variant: "blue" as const },
          { label: "Route API calls / mo", used: 842, cap: 1000, variant: "orange" as const },
          { label: "SMS notifications / mo", used: 3400, cap: 10000, variant: "default" as const },
        ].map((q) => (
          <div key={q.label}>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">{q.label}</span>
              <span className="font-mono text-[var(--text-tertiary)]">
                {q.used.toLocaleString("en-US")} / {q.cap.toLocaleString("en-US")}
              </span>
            </div>
            <Progress value={(q.used / q.cap) * 100} variant={q.variant} />
          </div>
        ))}
      </section>

      {/* ── Payment method + billing contact ───────────────────────── */}
      <section
        aria-label="Payment + contact"
        className="grid gap-5 md:grid-cols-2"
      >
        <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-[var(--text-primary)]">
              Payment method
            </h3>
            <Button variant="ghost" size="sm">
              Update
            </Button>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-[var(--bg-elevated)]">
              <CreditCard
                className="size-5 text-[var(--accent-text)]"
                aria-hidden="true"
              />
            </div>
            <div>
              <p className="font-mono text-sm text-[var(--text-primary)]">
                •••• •••• •••• 4242
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">
                Visa · expires 08/2028
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-[var(--text-primary)]">
              Billing contact
            </h3>
            <Button variant="ghost" size="sm">
              Edit
            </Button>
          </div>
          <p className="text-sm text-[var(--text-primary)]">Priya Nair</p>
          <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
            finance@example.com · Iron Route Logistics Ltd
          </p>
        </div>
      </section>

      {/* ── Invoices ──────────────────────────────────────────────── */}
      <section
        aria-labelledby="invoices"
        className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]"
      >
        <header className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <h3
            id="invoices"
            className="flex items-center gap-2 font-semibold text-[var(--text-primary)]"
          >
            <FileText className="size-4 text-[var(--accent-text)]" aria-hidden="true" />
            Invoices
          </h3>
          <Button variant="outline" size="sm">
            <Download className="size-3.5" aria-hidden="true" />
            Export all
          </Button>
        </header>
        <div className="overflow-x-auto">
          <table className="dense-table w-full">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th className="text-right">&nbsp;</th>
              </tr>
            </thead>
            <tbody>
              {INVOICES.map((inv) => (
                <tr key={inv.id}>
                  <td className="text-[var(--text-primary)]">{inv.id}</td>
                  <td className="text-[var(--text-secondary)]">{inv.date}</td>
                  <td className="text-[var(--text-primary)]">{inv.amount}</td>
                  <td>
                    <Badge variant="success">Paid</Badge>
                  </td>
                  <td className="text-right">
                    <Button variant="ghost" size="sm">
                      <Download className="size-3.5" aria-hidden="true" />
                      PDF
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
