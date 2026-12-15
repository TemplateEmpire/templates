'use client';

import Link from 'next/link';
import { AreaChart } from '@/components/charts/area-chart';
import {
  Activity,
  Bell,
  CreditCard,
  Key,
  Minus,
  Settings,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

type Period = '7d' | '30d' | '90d';

interface Metric {
  name: string;
  label: string;
  value: number;
  formattedValue: string;
  trend: number;
  trendDirection: 'up' | 'down' | 'flat';
  period: string;
}

interface ChartData {
  labels: string[];
  datasets: { label: string; data: number[] }[];
}

interface UserSummary {
  plan: { name: string; slug: string };
  subscription: { status: string; currentPeriodEnd: string; cancelledAt: string | null } | null;
  apiKeyCount: number;
  metrics: Metric[];
  chart: ChartData;
  recentActivity: {
    id: string;
    action: string;
    description: string;
    entityType: string | null;
    createdAt: string;
  }[];
}

function formatTrendPercent(trend: number) {
  return `${trend > 0 ? '+' : ''}${Math.round(trend * 10) / 10}%`;
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

interface UserDashboardProps {
  summary: UserSummary | null;
  period: Period;
  setPeriod: (p: Period) => void;
}

// No greeting copy at TL per design-system Section 13 dashboard anti-pattern.
export function UserDashboard({ summary, period, setPeriod }: UserDashboardProps) {
  const subscription = summary?.subscription ?? null;
  const metrics = summary?.metrics ?? [];
  const leadMetric = metrics[0];
  const supportingMetrics = metrics.slice(1, 3);
  const chartData = summary
    ? summary.chart.labels.map((label, i) => ({
        label,
        value: summary.chart.datasets[0]?.data[i] ?? 0,
      }))
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-2xl tracking-tight">Dashboard</h1>
        <div
          className="inline-flex w-fit rounded-lg border border-border bg-card p-0.5 text-sm"
          aria-label="Dashboard period"
        >
          {(['7d', '30d', '90d'] as Period[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              aria-pressed={period === p}
              className={`min-h-10 rounded-md px-4 transition-colors ${
                period === p
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/*
       * Bento grid - varied card sizes per design-system Section 14.1
       * (SaaS Starter family core paradigm). User-scoped KPIs keep the full-stack templates
       * aligned with the feature matrix without exposing admin/global metrics.
       */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-6 md:auto-rows-[minmax(150px,auto)]">
        {leadMetric && (
          <section
            aria-label={leadMetric.label}
            className="md:col-span-4 md:row-span-2 flex flex-col rounded-xl border border-border bg-card p-6"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {leadMetric.label}
            </p>
            <p className="mt-2 font-display text-4xl font-semibold tabular-nums text-foreground">
              {leadMetric.formattedValue}
            </p>
            <div className="mt-2 flex items-center gap-1 text-xs">
              {leadMetric.trendDirection === 'up' ? (
                <TrendingUp className="size-3 text-secondary" />
              ) : leadMetric.trendDirection === 'down' ? (
                <TrendingDown className="size-3 text-destructive" />
              ) : (
                <Minus className="size-3 text-muted-foreground" />
              )}
              <span
                className={
                  leadMetric.trendDirection === 'up'
                    ? 'text-secondary'
                    : leadMetric.trendDirection === 'down'
                      ? 'text-destructive'
                      : 'text-muted-foreground'
                }
              >
                {formatTrendPercent(leadMetric.trend)} vs prior {period}
              </span>
            </div>
            <div className="mt-4 flex-1">
              <AreaChart data={chartData} />
            </div>
          </section>
        )}

        {supportingMetrics.map((m) => (
          <section
            key={m.name}
            aria-label={m.label}
            className="md:col-span-2 flex flex-col rounded-xl border border-border bg-card p-5"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {m.label}
            </p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-foreground">
              {m.formattedValue}
            </p>
            <div className="mt-1 flex items-center gap-1 text-xs">
              {m.trendDirection === 'up' ? (
                <TrendingUp className="size-3 text-secondary" />
              ) : m.trendDirection === 'down' ? (
                <TrendingDown className="size-3 text-destructive" />
              ) : (
                <Minus className="size-3 text-muted-foreground" />
              )}
              <span
                className={
                  m.trendDirection === 'up'
                    ? 'text-secondary'
                    : m.trendDirection === 'down'
                      ? 'text-destructive'
                      : 'text-muted-foreground'
                }
              >
                {formatTrendPercent(m.trend)}
              </span>
            </div>
          </section>
        ))}

        <section
          aria-label="Current plan"
          className="md:col-span-3 flex flex-col rounded-xl border border-border bg-card p-6"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Current plan
          </p>
          <p className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground">
            {summary?.plan.name ?? 'Free'}
          </p>
          {subscription ? (
            <p className="mt-2 text-sm text-muted-foreground">
              {subscription.status === 'active' ? 'Renews' : 'Ends'}{' '}
              <span className="text-foreground">
                {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
              </span>
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              No active subscription. Upgrade to unlock more.
            </p>
          )}
          <div className="mt-auto pt-4">
            <Link
              href="/billing"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <CreditCard className="size-4" />
              Manage billing
            </Link>
          </div>
        </section>

        <section
          aria-label="Recent activity"
          className="md:col-span-3 md:row-span-2 flex flex-col rounded-xl border border-border bg-card p-6"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Recent activity
            </p>
            <Activity className="size-4 text-muted-foreground" />
          </div>
          {summary && summary.recentActivity.length > 0 ? (
            <ul className="mt-4 space-y-3 overflow-hidden">
              {summary.recentActivity.slice(0, 6).map((a) => (
                <li
                  key={a.id}
                  className="flex items-start gap-3 border-b border-border/50 pb-3 last:border-b-0"
                >
                  <span className="shrink-0 pt-0.5 font-mono text-xs text-muted-foreground">
                    {timeAgo(a.createdAt)}
                  </span>
                  <span className="font-mono text-xs text-primary">{a.action}</span>
                  <span className="truncate text-xs text-foreground">{a.description}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-sm text-muted-foreground">
              No activity yet. Take an action to see events here.
            </p>
          )}
        </section>

        <section
          aria-label="Quick actions"
          className="md:col-span-3 flex flex-col rounded-xl border border-border bg-card p-6"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Quick actions
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {[
              { href: '/billing', icon: CreditCard, label: 'Billing' },
              { href: '/settings', icon: Settings, label: 'Settings' },
              { href: '/settings?tab=integrations', icon: Key, label: 'API keys' },
              { href: '/settings?tab=notifications', icon: Bell, label: 'Notifications' },
            ].map(({ href, icon: Icon, label }) => (
              <Link
                key={href}
                href={href}
                className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Icon className="size-4" />
                {label}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
