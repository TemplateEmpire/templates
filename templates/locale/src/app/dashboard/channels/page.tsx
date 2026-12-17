/* DEMO_CONTENT
 * Channels page — five channel cards plus a portfolio sync-state summary.
 */
"use client";

import { CheckCircle2, AlertTriangle, WifiOff, Plug } from "lucide-react";
import { ChannelStatusCard } from "@/components/dashboard/ChannelStatusCard";
import { CHANNELS } from "@/lib/locale-mock-data";

export default function ChannelsPage() {
  const totals = CHANNELS.reduce(
    (acc, c) => {
      acc.bookings += c.bookingsThisMonth;
      acc.revenue += c.revenueThisMonth;
      if (c.syncStatus === "Healthy") acc.healthy += 1;
      if (c.syncStatus === "Degraded") acc.degraded += 1;
      if (c.syncStatus === "Failing") acc.failing += 1;
      if (c.parityWarning) acc.parityWarnings += 1;
      return acc;
    },
    { bookings: 0, revenue: 0, healthy: 0, degraded: 0, failing: 0, parityWarnings: 0 },
  );

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
            Distribution
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] md:text-3xl">
            Channels
          </h1>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">
            {CHANNELS.length} connected · {totals.bookings} bookings MTD · ${totals.revenue.toLocaleString("en-US")} revenue MTD
          </p>
        </div>
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--brand-accent)]/30 bg-[var(--brand-accent)]/10 px-4 py-2.5 text-sm font-semibold text-[var(--brand-accent-text)] transition-colors hover:bg-[var(--brand-accent)]/20"
        >
          <Plug className="h-4 w-4" aria-hidden="true" />
          Connect channel
        </button>
      </header>

      {/* Sync summary strip */}
      <section
        aria-label="Sync state summary"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        <SummaryTile
          label="Healthy"
          count={totals.healthy}
          sev="success"
          Icon={CheckCircle2}
        />
        <SummaryTile
          label="Degraded"
          count={totals.degraded}
          sev="warning"
          Icon={AlertTriangle}
        />
        <SummaryTile
          label="Failing"
          count={totals.failing}
          sev="error"
          Icon={WifiOff}
        />
        <SummaryTile
          label="Parity warnings"
          count={totals.parityWarnings}
          sev="warning"
          Icon={AlertTriangle}
        />
      </section>

      {/* Channel cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {CHANNELS.map((channel) => (
          <ChannelStatusCard key={channel.id} channel={channel} />
        ))}
      </div>
    </div>
  );
}

function SummaryTile({
  label,
  count,
  sev,
  Icon,
}: {
  label: string;
  count: number;
  sev: "success" | "warning" | "error" | "info";
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}) {
  return (
    <div className="rounded-xl border border-white/8 bg-[var(--bg-surface)] p-4">
      <div className="mb-1 flex items-center gap-1.5">
        <Icon
          className="h-3.5 w-3.5"
          aria-hidden={true}
        />
        <span
          className="text-[10px] font-semibold uppercase tracking-widest"
          style={{ color: `var(--severity-${sev})` }}
        >
          {label}
        </span>
      </div>
      <p className="font-display text-2xl font-normal tabular-nums text-[var(--text-primary)]">
        {count}
      </p>
    </div>
  );
}
