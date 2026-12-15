/* DEMO_CONTENT */
/*
 * Usage cost projection card. Billing period, elapsed days, projected
 * totals, plan limit, and savings copy are illustrative seed metrics.
 * Replace with real billing data before publishing.
 */
"use client";

import { Calendar, DollarSign, Sparkles } from "lucide-react";
import { COST_TOTAL, COST_PROJECTED } from "@/components/dashboard/usage-data";
import { SITE_CONFIG } from "@/lib/site-config";

export function UsageCostProjection() {
  return (
    <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
      <div className="mb-6">
        <h2 className="font-semibold text-(--text-primary)">Cost Projection</h2>
        <p className="text-xs text-(--text-tertiary)">Based on your current usage pattern for this billing cycle</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-(--glass-5) bg-(--bg-elevated) p-4">
          <div className="mb-2 flex items-center gap-2">
            <Calendar className="h-4 w-4 text-(--text-tertiary)" />
            <span className="text-xs text-(--text-tertiary)">Billing period</span>
          </div>
          <p className="text-sm font-semibold text-(--text-primary)">Mar 1 – Mar 31</p>
          <p className="mt-1 text-xs text-(--text-tertiary)">4 of 31 days elapsed</p>
        </div>

        <div className="rounded-xl border border-(--glass-5) bg-(--bg-elevated) p-4">
          <div className="mb-2 flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-(--text-tertiary)" />
            <span className="text-xs text-(--text-tertiary)">Projected total</span>
          </div>
          <p className="text-sm font-semibold text-(--text-primary)">${COST_PROJECTED.toFixed(2)}</p>
          <p className="mt-1 text-xs text-severity-warning">+45% vs last month ($284.50)</p>
        </div>

        <div className="rounded-xl border border-(--glass-5) bg-(--bg-elevated) p-4">
          <div className="mb-2 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-(--text-tertiary)" />
            <span className="text-xs text-(--text-tertiary)">Savings tip</span>
          </div>
          <p className="text-sm font-semibold text-(--text-primary)">Switch to {SITE_CONFIG.name} Fast</p>
          <p className="mt-1 text-xs text-severity-success">{SITE_CONFIG.name} Fast could save ~$62/mo for basic tasks</p>
        </div>
      </div>

      {/* Visual projection bar */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between text-xs text-(--text-tertiary)">
          <span>$0</span>
          <span className="text-(--text-secondary)">Plan limit: $500</span>
        </div>
        <div className="relative h-4 overflow-hidden rounded-full bg-(--glass-5)">
          <div className="absolute inset-y-0 left-0 rounded-full bg-(--brand-accent)" style={{ width: `${(COST_TOTAL / 500) * 100}%` }} />
          <div className="absolute inset-y-0 left-0 rounded-full bg-(--brand-accent)/20" style={{ width: `${(COST_PROJECTED / 500) * 100}%` }} />
        </div>
        <div className="mt-1.5 flex items-center gap-4 text-xs text-(--text-tertiary)">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-(--brand-accent)" /> Current: ${COST_TOTAL.toFixed(2)}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-(--brand-accent)/30" /> Projected: ${COST_PROJECTED.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
