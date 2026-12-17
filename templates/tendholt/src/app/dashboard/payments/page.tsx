/* DEMO_CONTENT
 * Payments page for Tendholt — Service Business CRM.
 * Replace MOCK_PAYMENTS with live transaction data from your API.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { CreditCard, TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { MOCK_PAYMENTS, REVENUE_MONTHLY } from "@/lib/tendholt-mock-data";

const SUMMARY = [
  { label: "Revenue this month", value: "£3,670", icon: TrendingUp, sub: "+12% vs last month" },
  { label: "Outstanding", value: "£75", icon: AlertCircle, sub: "1 unpaid invoice" },
  { label: "Transactions", value: MOCK_PAYMENTS.length.toString(), icon: CreditCard, sub: "All time" },
];

const TYPE_LABELS: Record<string, string> = { full: "Full payment", deposit: "Deposit", tip: "Tip", refund: "Refund" };
type PaymentStatus = "paid" | "outstanding" | "refunded";
const STATUS_CONFIG: Record<PaymentStatus, { style: string; icon: React.ComponentType<{ className?: string }> }> = {
  paid: { style: "text-[var(--severity-success)]", icon: CheckCircle2 },
  outstanding: { style: "text-[var(--severity-warning)]", icon: AlertCircle },
  refunded: { style: "text-(--text-tertiary)", icon: CreditCard },
};

export default function PaymentsPage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8">
      <header>
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">Finance</p>
        <h1 className="text-2xl font-semibold tracking-tight">Payments</h1>
      </header>

      {/* Summary cards */}
      <section aria-label="Payment summary" className="grid gap-4 sm:grid-cols-3">
        {SUMMARY.map((s) => (
          <div key={s.label} className="rounded-xl border border-tint/8 bg-(--bg-elevated) p-5">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-medium text-(--text-tertiary)">{s.label}</p>
              <s.icon aria-hidden="true" className="h-4 w-4 text-(--brand-accent-text)" />
            </div>
            <p className="text-2xl font-semibold text-(--text-primary)">{s.value}</p>
            <p className="mt-1 text-xs text-(--text-tertiary)">{s.sub}</p>
          </div>
        ))}
      </section>

      {/* Revenue chart */}
      <section aria-labelledby="revenue-chart-heading" className="rounded-xl border border-tint/8 bg-(--bg-elevated) p-6">
        <h2 id="revenue-chart-heading" className="mb-4 text-sm font-semibold text-(--text-primary)">Revenue: this month by week</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={[...REVENUE_MONTHLY]} barSize={36}>
            <XAxis dataKey="week" tick={{ fontSize: 11, fill: "var(--text-tertiary)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "var(--text-tertiary)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `£${v}`} width={42} />
            <Tooltip
              contentStyle={{ backgroundColor: "var(--bg-surface)", borderWidth: "1px", borderStyle: "solid", borderColor: "var(--scrim-light-08)", borderRadius: "0.75rem", fontSize: "12px" }}
              formatter={(value) => [`£${value as number}`, "Revenue"]}
            />
            <Bar dataKey="revenue" fill="var(--brand-accent)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>

      {/* Transaction table */}
      <section aria-labelledby="transactions-heading">
        <h2 id="transactions-heading" className="mb-3 text-sm font-semibold text-(--text-primary)">Recent transactions</h2>
        <ul className="space-y-2">
          {MOCK_PAYMENTS.map((payment) => {
            const cfg = STATUS_CONFIG[payment.status as PaymentStatus];
            const Icon = cfg.icon;
            return (
              <li
                key={payment.id}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-tint/8 bg-(--bg-elevated) px-5 py-3.5"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-(--brand-accent)/10 text-xs font-semibold text-(--brand-accent-text)">
                  {payment.clientInitials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-(--text-primary)">{payment.clientName}</p>
                  <p className="text-xs text-(--text-tertiary)">{payment.service} · {TYPE_LABELS[payment.type]}</p>
                </div>
                <span className="text-xs text-(--text-tertiary)">{payment.date}</span>
                <div className="flex items-center gap-1.5">
                  <Icon aria-hidden="true" className={`h-3.5 w-3.5 ${cfg.style}`} />
                  <span className={`text-xs font-medium capitalize ${cfg.style}`}>{payment.status}</span>
                </div>
                <div className={`min-w-[52px] text-right text-sm font-semibold ${payment.type === "refund" ? "text-[var(--severity-error)]" : "text-(--text-primary)"}`}>
                  {payment.type === "refund" ? "-" : ""}£{payment.amount}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
