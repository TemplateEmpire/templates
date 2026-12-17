"use client";

import { MotionDiv } from "@/lib/motion";
import { InvoiceHistory, MINI_STATS, PaymentMethodPanel, PlanComparison } from "@/app/dashboard/billing/billing-sections";

/* DEMO_CONTENT */

export default function BillingPage() {
  const requestsUsed = 124000;
  const requestsLimit = 500000;
  const pct = Math.round((requestsUsed / requestsLimit) * 100);

  return (
    <div className="space-y-6">
      <MotionDiv initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: "easeOut" }}>
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">Billing</h1>
        <p className="mt-1 text-sm text-[var(--text-tertiary)]">Manage your plan and payment details.</p>
      </MotionDiv>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <MotionDiv
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
          className="rounded-lg border border-[var(--brand-accent)]/30 bg-[var(--bg-surface)] p-5"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--brand-accent)]">Pro plan - current billing period</p>
              <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">Resets Apr 1, 2025</p>
            </div>
            <span className="rounded-full bg-[var(--brand-accent)] px-2.5 py-0.5 text-xs font-medium text-[var(--bg-deep)]">Active</span>
          </div>

          <div className="mt-4 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">API Requests</span>
              <span className="tabular-nums text-[var(--text-tertiary)]">
                {requestsUsed.toLocaleString("en-US")} / {requestsLimit.toLocaleString("en-US")}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
              <MotionDiv
                className="h-full origin-left rounded-full bg-[var(--brand-accent)]"
                style={{ width: `${pct}%` }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: 0.9,
                  delay: 0.45,
                  ease: [0.25, 0.46, 0.45, 0.94],
                }}
              />
            </div>
            <p className="text-right text-xs text-[var(--text-tertiary)]">{pct}% used</p>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-4 border-t border-[var(--border-primary)] pt-4">
            {MINI_STATS.map((stat, i) => (
              <MotionDiv
                key={stat.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: 0.58 + i * 0.09,
                  ease: "easeOut",
                }}
                className="text-center text-xs"
              >
                <p className="font-semibold text-[var(--text-primary)]">{stat.value}</p>
                <p className="text-[var(--text-tertiary)]">{stat.label}</p>
              </MotionDiv>
            ))}
          </div>
        </MotionDiv>

        <PaymentMethodPanel />
      </div>

      <PlanComparison />
      <InvoiceHistory />
    </div>
  );
}
