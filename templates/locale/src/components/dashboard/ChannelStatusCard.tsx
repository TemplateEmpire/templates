/* ChannelStatusCard — per-channel card used on /dashboard/channels.
 * Sync status indicator (green/amber/red), bookings + revenue this month,
 * commission %, and rate-parity warning when divergence is detected.
 */
"use client";

import { Wifi, WifiOff, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { DEMO_NOW, type Channel } from "@/lib/locale-mock-data";
import { cn } from "@/lib/utils";

interface ChannelStatusCardProps {
  channel: Channel;
  /** Optional currency symbol for the revenue line. Default `$`. */
  currencySymbol?: string;
  className?: string;
}

const SYNC_STYLE = {
  Healthy: {
    sev: "success" as const,
    Icon: CheckCircle2,
    label: "Synced",
    pulseColour: "var(--severity-success)",
  },
  Degraded: {
    sev: "warning" as const,
    Icon: AlertTriangle,
    label: "Degraded",
    pulseColour: "var(--severity-warning)",
  },
  Failing: {
    sev: "error" as const,
    Icon: WifiOff,
    label: "Failing",
    pulseColour: "var(--severity-error)",
  },
};

function formatRelativeTime(iso: string): string {
  const now = new Date(DEMO_NOW).getTime();
  const t = new Date(iso).getTime();
  const diffMin = Math.round((now - t) / 60_000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  return `${diffHr}h ago`;
}

export function ChannelStatusCard({
  channel,
  currencySymbol = "$",
  className,
}: ChannelStatusCardProps) {
  const sync = SYNC_STYLE[channel.syncStatus];
  const SyncIcon = sync.Icon;

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-5 transition-all duration-300 hover:border-[var(--brand-accent)]/20",
        className,
      )}
      aria-labelledby={`${channel.id}-name`}
    >
      {/* Header: channel name + sync chip */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
            style={{
              background: "color-mix(in oklch, var(--brand-accent) 12%, transparent)",
              borderColor: "color-mix(in oklch, var(--brand-accent) 25%, transparent)",
            }}
            aria-hidden="true"
          >
            <Wifi className="h-4 w-4" style={{ color: "var(--brand-accent-text)" }} />
          </div>
          <div className="min-w-0">
            <h3 id={`${channel.id}-name`} className="truncate text-base font-semibold text-[var(--text-primary)]">
              {channel.name}
            </h3>
            <p className="text-[11px] text-[var(--text-tertiary)]">
              {channel.commissionPct === 0
                ? "0% commission"
                : `${channel.commissionPct}% commission`}
            </p>
          </div>
        </div>

        <span
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider"
          style={{
            color: `var(--severity-${sync.sev})`,
            background: `color-mix(in srgb, var(--severity-${sync.sev}) 12%, transparent)`,
            borderColor: `color-mix(in srgb, var(--severity-${sync.sev}) 25%, transparent)`,
          }}
        >
          <SyncIcon className="h-3 w-3" aria-hidden="true" />
          {sync.label}
        </span>
      </div>

      {/* KPI row */}
      <dl className="mb-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/6 bg-[var(--bg-deep)] p-3">
          <dt className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
            Bookings · MTD
          </dt>
          <dd className="mt-1 font-mono text-lg font-semibold text-[var(--text-primary)] tabular-nums">
            {channel.bookingsThisMonth}
          </dd>
        </div>
        <div className="rounded-xl border border-white/6 bg-[var(--bg-deep)] p-3">
          <dt className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
            Revenue · MTD
          </dt>
          <dd className="mt-1 font-mono text-lg font-semibold text-[var(--text-primary)] tabular-nums">
            {currencySymbol}
            {channel.revenueThisMonth.toLocaleString("en-US")}
          </dd>
        </div>
      </dl>

      {/* Parity warning + last sync */}
      {channel.parityWarning ? (
        <div
          role="status"
          className="mb-3 flex items-start gap-2 rounded-xl border px-3 py-2 text-xs"
          style={{
            color: "var(--severity-warning)",
            background: "color-mix(in srgb, var(--severity-warning) 8%, transparent)",
            borderColor: "color-mix(in srgb, var(--severity-warning) 22%, transparent)",
          }}
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold">Rate parity warning:</strong> one or more linked
            listings diverge from your central rate by more than the parity threshold.
          </span>
        </div>
      ) : null}

      <div className="mt-auto flex items-center gap-2 border-t border-white/6 pt-3">
        <Clock className="h-3 w-3 text-[var(--text-tertiary)]" aria-hidden="true" />
        <span className="text-[11px] text-[var(--text-tertiary)]">
          Last sync · <time dateTime={channel.lastSyncAt}>{formatRelativeTime(channel.lastSyncAt)}</time>
        </span>
      </div>
    </article>
  );
}
