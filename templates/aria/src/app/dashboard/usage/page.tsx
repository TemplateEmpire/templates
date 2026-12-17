/* DEMO_CONTENT */
/*
 * Dashboard surface: renders demo seed data imported from a sibling
 * `*-data.ts` file (look for the import at the top of the source).
 * The data file carries the canonical replacement checklist; this page is
 * presentation only. Developers must replace seed data, plan limits, demo
 * counts, fake usernames, fake emails, and any plausible-looking metrics
 * before publishing. See DEMO_CONTENT.md for the full list.
 */

"use client";

import { useState } from "react";
import {
  Zap, TrendingUp, DollarSign, Clock,
  ArrowUpRight, ArrowDownRight, Download,
} from "lucide-react";
import { useCountUp } from "@/hooks/use-count-up";
import { QUOTA, COST_TOTAL, COST_PROJECTED, RATE_LIMIT, DATE_RANGES, getQuotaBarColor } from "@/components/dashboard/usage-data";
import { UsageDailyChart } from "@/components/dashboard/UsageDailyChart";
import { UsageCostByModel } from "@/components/dashboard/UsageCostByModel";
import { UsagePeakHours } from "@/components/dashboard/UsagePeakHours";
import { UsageAlerts } from "@/components/dashboard/UsageAlerts";
import { UsageCostProjection } from "@/components/dashboard/UsageCostProjection";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";

export default function UsagePage() {
  const [dateRange, setDateRange] = useState<string>("7d");

  const quotaPct = Math.round((QUOTA.used / QUOTA.limit) * 100);
  const ratePct = Math.round((RATE_LIMIT.current / RATE_LIMIT.max) * 100);

  const tokensCounter = useCountUp({ end: 305000 });
  const costCounter = useCountUp({ end: COST_TOTAL, prefix: "$", decimals: 2 });
  const projectedCounter = useCountUp({ end: COST_PROJECTED, prefix: "$", decimals: 2 });
  const latencyCounter = useCountUp({ end: 142, suffix: "ms" });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-(--text-primary)">Usage & Billing</h1>
          <p className="text-sm text-(--text-tertiary)">Monitor token consumption, costs, and rate limits.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-(--glass-10) p-0.5">
            {DATE_RANGES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setDateRange(r)}
                aria-pressed={dateRange === r}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-3 py-1.5 text-xs font-medium transition-colors md:min-h-9 md:min-w-9 ${
                  dateRange === r
                    ? "bg-(--brand-accent)/10 text-(--brand-accent-text)"
                    : "text-(--text-tertiary) hover:text-(--text-secondary)"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <button type="button" className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border border-(--glass-10) px-3 py-1.5 text-xs text-(--text-secondary) transition-colors hover:border-(--glass-20) md:min-h-9">
            <Download className="h-3 w-3" />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl text-severity-info bg-severity-info/10"><Zap className="h-4 w-4" /></div>
            <span className="flex items-center gap-0.5 text-xs font-medium text-severity-success"><ArrowUpRight className="h-3 w-3" /> +12.3%</span>
          </div>
          <p ref={tokensCounter.ref} className="text-2xl font-bold text-(--text-primary)">{tokensCounter.formattedValue}</p>
          <p className="mt-1 text-xs text-(--text-tertiary)">Tokens used this month</p>
        </div>
        <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--model-violet)] bg-[var(--model-violet)]/10"><DollarSign className="h-4 w-4" /></div>
            <span className="flex items-center gap-0.5 text-xs font-medium text-severity-warning"><TrendingUp className="h-3 w-3" /> +$22.40</span>
          </div>
          <p ref={costCounter.ref} className="text-2xl font-bold text-(--text-primary)">{costCounter.formattedValue}</p>
          <p className="mt-1 text-xs text-(--text-tertiary)">Cost this billing cycle</p>
        </div>
        <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl text-severity-warning bg-severity-warning/10"><TrendingUp className="h-4 w-4" /></div>
            <span className="flex items-center gap-0.5 text-xs font-medium text-severity-error"><ArrowUpRight className="h-3 w-3" /> +45%</span>
          </div>
          <p ref={projectedCounter.ref} className="text-2xl font-bold text-(--text-primary)">{projectedCounter.formattedValue}</p>
          <p className="mt-1 text-xs text-(--text-tertiary)">Projected end-of-month</p>
        </div>
        <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl text-severity-success bg-severity-success/10"><Clock className="h-4 w-4" /></div>
            <span className="flex items-center gap-0.5 text-xs font-medium text-severity-info"><ArrowDownRight className="h-3 w-3" /> -18ms</span>
          </div>
          <p ref={latencyCounter.ref} className="text-2xl font-bold text-(--text-primary)">{latencyCounter.formattedValue}</p>
          <p className="mt-1 text-xs text-(--text-tertiary)">Average response latency</p>
        </div>
      </div>

      {/* Quota + Rate Limit Bars */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-(--text-primary)">Token Quota</h2>
            <span className={`rounded-lg px-2 py-0.5 text-xs font-medium ${quotaPct >= 80 ? "bg-severity-warning/10 text-severity-warning" : "bg-severity-success/10 text-severity-success"}`}>{quotaPct}% used</span>
          </div>
          <div className="mb-2 h-3 overflow-hidden rounded-full bg-(--glass-5)">
            <div
              className={`h-full rounded-full ${getQuotaBarColor(quotaPct)}`}
              style={{ transform: `scaleX(${quotaPct / 100})`, transformOrigin: "left" }}
            />
          </div>
          <div className="flex justify-between text-xs text-(--text-tertiary)">
            <span>{(QUOTA.used / 1000).toFixed(0)}k used</span>
            <span>{(QUOTA.limit / 1000).toFixed(0)}k limit</span>
          </div>
        </div>
        <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-(--text-primary)">Rate Limit</h2>
            <span className="rounded-lg bg-severity-success/10 px-2 py-0.5 text-xs font-medium text-severity-success">{ratePct}% capacity</span>
          </div>
          <div className="mb-2 h-3 overflow-hidden rounded-full bg-(--glass-5)">
            <div
              className="h-full rounded-full bg-(--brand-accent)"
              style={{ transform: `scaleX(${ratePct / 100})`, transformOrigin: "left" }}
            />
          </div>
          <div className="flex justify-between text-xs text-(--text-tertiary)">
            <span>{RATE_LIMIT.current.toLocaleString("en-US")} req/min current</span>
            <span>{RATE_LIMIT.max.toLocaleString("en-US")} req/min max</span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <UsageDailyChart />
        <UsageCostByModel />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <UsagePeakHours />
        <UsageAlerts />
      </div>

      <UsageCostProjection />

      <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
    </div>
  );
}
