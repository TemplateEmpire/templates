/* DEMO_CONTENT
 * Casewold — Dashboard Overview.
 * Shows KPI tiles, upcoming deadlines, matter status summary, and activity feed.
 * Replace data imports with your real API calls before publishing.
 */
"use client";

import Link from "next/link";
import {
  Briefcase,
  Clock,
  DollarSign,
  AlertTriangle,
  ArrowRight,
  FileText,
  Bell,
} from "lucide-react";
import { AnimatedCounter } from "@/components/dashboard/AnimatedCounter";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";
import { MATTERS, INVOICES, TIME_ENTRIES, ACTIVITY } from "@/lib/dashboard-data";

// Derived KPIs
const openMatters = MATTERS.filter((m) => m.status !== "Closed").length;
const unbilledHours = TIME_ENTRIES.filter((t) => !t.billed).reduce((s, t) => s + t.hours, 0);
const unbilledPotential = Math.round(unbilledHours * 285);
const outstanding = INVOICES.filter((i) => i.status === "Sent" || i.status === "Overdue")
  .reduce((s, i) => s + i.amount, 0);
const overdueCount = INVOICES.filter((i) => i.status === "Overdue").length;
const urgentDeadlines = MATTERS.filter((m) => m.daysUntilDeadline <= 14 && m.status !== "Closed").length;

interface KpiCard {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  change: string;
  positive: boolean;
  icon: typeof Briefcase;
  href: string;
}

const KPI_CARDS: KpiCard[] = [
  {
    label: "Open Matters",
    value: openMatters,
    change: "+2 this week",
    positive: false,
    icon: Briefcase,
    href: "/dashboard/matters/",
  },
  {
    label: "Unbilled Hours",
    value: unbilledHours,
    suffix: "h",
    decimals: 1,
    change: `$${unbilledPotential.toLocaleString("en-US")} potential`,
    positive: true,
    icon: Clock,
    href: "/dashboard/time/",
  },
  {
    label: "Outstanding",
    value: outstanding,
    prefix: "$",
    change: `${overdueCount} invoices overdue`,
    positive: false,
    icon: DollarSign,
    href: "/dashboard/billing/",
  },
  {
    label: "Urgent Deadlines",
    value: urgentDeadlines,
    change: "within 14 days",
    positive: false,
    icon: AlertTriangle,
    href: "/dashboard/calendar/",
  },
];

const upcomingMatters = [...MATTERS]
  .filter((m) => m.status !== "Closed")
  .sort((a, b) => a.daysUntilDeadline - b.daysUntilDeadline)
  .slice(0, 5);

const ACTIVITY_ICONS: Record<string, typeof FileText> = {
  time: Clock,
  invoice: DollarSign,
  matter: Briefcase,
  document: FileText,
  note: Bell,
};

const STATUS_COLORS: Record<string, string> = {
  Intake: "bg-[var(--severity-info)]",
  Active: "bg-[var(--severity-success)]",
  Review: "bg-[var(--severity-warning)]",
  Closing: "bg-[color-mix(in_srgb,var(--severity-warning)_70%,var(--severity-error))]",
  Closed: "bg-tint/20",
};

function DeadlineBadge({ days }: { days: number }) {
  if (days <= 7) return <span className="text-xs font-semibold text-[var(--severity-error)] tabular-nums">{days}d</span>;
  if (days <= 14) return <span className="text-xs font-semibold text-[var(--severity-warning)] tabular-nums">{days}d</span>;
  return <span className="text-xs text-(--text-tertiary) tabular-nums">{days}d</span>;
}

export default function DashboardOverview() {
  const PIPELINE = (["Intake", "Active", "Review", "Closing"] as const).map((status) => ({
    status,
    count: MATTERS.filter((m) => m.status === status).length,
  }));
  const totalInPipeline = PIPELINE.reduce((s, p) => s + p.count, 0);

  return (
    <div className="flex flex-col gap-8">
      {/* Page header */}
      <header>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Overview</p>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Good morning</h1>
        <p className="text-sm text-muted-foreground">Here&apos;s what needs your attention today.</p>
      </header>

      {/* KPI cards */}
      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {KPI_CARDS.map(({ label, value, prefix, suffix, decimals, change, positive, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5 transition-all duration-200 hover:border-(--brand-accent)/30 hover:shadow-[0_0_20px_var(--brand-glow)]"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
              <Icon className="h-4 w-4 text-muted-foreground group-hover:text-(--brand-accent-text) transition-colors" aria-hidden="true" />
            </div>
            <p className="text-3xl font-semibold tracking-tight text-(--text-primary) tabular-nums">
              <AnimatedCounter value={value} prefix={prefix} suffix={suffix} decimals={decimals} duration={1500} />
            </p>
            <p className={`mt-1 text-xs ${positive ? "text-[var(--severity-success)]" : "text-muted-foreground"}`}>
              {change}
            </p>
          </Link>
        ))}
      </section>

      {/* Main content grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Upcoming deadlines */}
        <section
          aria-labelledby="deadlines-heading"
          className="lg:col-span-2 rounded-xl border border-(--border-subtle) bg-(--bg-elevated)"
        >
          <div className="flex items-center justify-between border-b border-(--border-subtle) px-4 py-3 sm:px-6 sm:py-4">
            <h2 id="deadlines-heading" className="text-sm font-semibold">Upcoming Deadlines</h2>
            <Link
              href="/dashboard/matters/"
              className="flex items-center gap-1 text-xs text-(--brand-accent-text) hover:text-(--brand-accent-text) transition-colors"
            >
              View all
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
          <div className="divide-y divide-(--border-subtle)">
            {upcomingMatters.map((m) => (
              <div key={m.id} className="flex items-start gap-3 px-4 py-3 sm:items-center sm:gap-4 sm:px-6 sm:py-4 hover:bg-tint/3 transition-colors">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold"
                  style={{ background: "color-mix(in oklch, var(--brand-accent) 12%, transparent)", color: "var(--brand-accent-text)", border: "1px solid color-mix(in oklch, var(--brand-accent) 20%, transparent)" }}
                  aria-hidden="true"
                >
                  {m.type.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-(--text-primary)">{m.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{m.client} · {m.type}</p>
                  {/* Mobile-only status/days strip — keeps the right column off the row */}
                  <div className="mt-1.5 flex items-center gap-2 text-xs sm:hidden">
                    <div className="flex items-center gap-1">
                      <div className={`h-1.5 w-1.5 rounded-full ${STATUS_COLORS[m.status] ?? "bg-tint/20"}`} aria-hidden="true" />
                      <span className="text-muted-foreground">{m.status}</span>
                    </div>
                    <span className="text-(--text-tertiary)">·</span>
                    <DeadlineBadge days={m.daysUntilDeadline} />
                  </div>
                </div>
                {/* Desktop right column */}
                <div className="hidden sm:flex items-center gap-3 shrink-0">
                  <div className="flex items-center gap-1">
                    <div className={`h-1.5 w-1.5 rounded-full ${STATUS_COLORS[m.status] ?? "bg-tint/20"}`} aria-hidden="true" />
                    <span className="text-xs text-muted-foreground">{m.status}</span>
                  </div>
                  <DeadlineBadge days={m.daysUntilDeadline} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Activity feed */}
        <section
          aria-labelledby="activity-heading"
          className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated)"
        >
          <div className="border-b border-(--border-subtle) px-4 py-3 sm:px-6 sm:py-4">
            <h2 id="activity-heading" className="text-sm font-semibold">Recent Activity</h2>
          </div>
          <div className="flex flex-col divide-y divide-(--border-subtle)">
            {ACTIVITY.map((item) => {
              const Icon = ACTIVITY_ICONS[item.type] ?? FileText;
              return (
                <div key={item.id} className="flex items-start gap-3 px-4 py-3 sm:px-6 sm:py-4">
                  <div
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                    style={{ background: "color-mix(in oklch, var(--brand-accent) 10%, transparent)" }}
                    aria-hidden="true"
                  >
                    <Icon className="h-3 w-3" style={{ color: "var(--brand-accent-text)" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-(--text-primary) leading-snug">{item.description}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground truncate">
                      {item.matterName} · {item.user}
                    </p>
                  </div>
                  <time className="shrink-0 text-[10px] text-muted-foreground whitespace-nowrap">{item.time}</time>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Matter pipeline */}
      <section
        aria-labelledby="status-heading"
        className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 id="status-heading" className="text-sm font-semibold">Matter Pipeline</h2>
          <Link
            href="/dashboard/matters/"
            className="flex items-center gap-1 text-xs text-(--brand-accent-text) hover:text-(--brand-accent-text) transition-colors"
          >
            Open Kanban <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
        <div className="flex gap-4 flex-wrap mb-4">
          {PIPELINE.map(({ status, count }) => (
            <div key={status} className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${STATUS_COLORS[status]}`} aria-hidden="true" />
              <span className="text-sm font-semibold text-(--text-primary) tabular-nums">
                <AnimatedCounter value={count} duration={1100} />
              </span>
              <span className="text-xs text-muted-foreground">{status}</span>
            </div>
          ))}
        </div>
        {/* Animated pipeline bar — segments grow from left, staggered */}
        <div className="flex h-2 rounded-full overflow-hidden gap-0.5" aria-hidden="true">
          {PIPELINE.map(({ status, count }, i) => {
            const pct = (count / totalInPipeline) * 100;
            return (
              <div
                key={status}
                className={`${STATUS_COLORS[status]} rounded-full`}
                style={{
                  width: `${pct}%`,
                  transformOrigin: "left center",
                  animation: `bar-grow 900ms ${i * 130}ms cubic-bezier(0.22, 1, 0.36, 1) both`,
                }}
              />
            );
          })}
        </div>
      </section>

      <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
    </div>
  );
}
