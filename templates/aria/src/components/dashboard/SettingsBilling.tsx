/* DEMO_CONTENT */
/*
 * Billing settings use sample plan names, token allowances, card details,
 * invoice history, and renewal dates for layout only. Replace with your real
 * billing provider data and approved commercial terms before publishing.
 */
"use client";

import { INVOICES } from "./settings-data";

export function SettingsBilling() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-(--text-primary)">Current Plan</h2>
          <span className="rounded-full bg-(--brand-accent)/10 px-3 py-1 text-xs font-medium text-(--brand-accent-text)">Pro</span>
        </div>
        <p className="mb-1 text-3xl font-bold text-(--text-primary)">$29<span className="text-base font-normal text-(--text-tertiary)">/mo</span></p>
        <p className="mb-4 text-sm text-(--text-tertiary)">100,000 tokens/month · 10 team members · Priority support</p>
        <div className="mb-4">
          <div className="mb-1 flex justify-between text-xs text-(--text-tertiary)">
            <span>75,000 / 100,000 tokens</span>
            <span>75%</span>
          </div>
          <div className="h-2 rounded-full bg-(--glass-5)">
            <div className="h-full w-3/4 rounded-full bg-(--brand-accent)" />
          </div>
          <p className="mt-1 text-xs text-(--text-tertiary)">Resets Mar 1, 2025 · ~25,000 tokens remaining</p>
        </div>
        <div className="flex gap-3">
          <button type="button" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-(--brand-accent) px-4 py-2 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)">
            Upgrade to Enterprise
          </button>
          <button type="button" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-(--glass-10) px-4 py-2 text-sm text-(--text-secondary) transition-colors hover:border-(--glass-20)">
            Manage Billing
          </button>
        </div>
      </div>
      <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
        <h2 className="mb-4 font-semibold text-(--text-primary)">Payment Method</h2>
        <div className="flex items-center gap-3 rounded-xl border border-(--glass-5) bg-(--bg-elevated) p-3">
          <div className="flex h-9 w-14 items-center justify-center rounded-lg bg-(--glass-5) text-xs font-bold text-(--text-secondary)">
            VISA
          </div>
          <div className="flex-1">
            <p className="text-sm text-(--text-primary)">&bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 4242</p>
            <p className="text-xs text-(--text-tertiary)">Expires 12/26</p>
          </div>
          <button type="button" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 text-xs text-(--brand-accent-text) hover:underline md:min-h-7 md:min-w-0">Change</button>
        </div>
      </div>
      <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
        <h2 className="mb-4 font-semibold text-(--text-primary)">Invoice History</h2>
        <div className="space-y-2">
          {INVOICES.map((inv) => (
            <div key={inv.date} className="flex items-center gap-3 rounded-xl border border-(--glass-5) bg-(--bg-elevated) px-4 py-3">
              <span className="text-sm text-(--text-primary)">{inv.date}</span>
              <span className="ml-auto font-mono text-sm text-(--text-secondary)">{inv.amount}</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                inv.status === "Paid" ? "bg-severity-success/10 text-severity-success" : "bg-severity-warning/10 text-severity-warning"
              }`}>
                {inv.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
