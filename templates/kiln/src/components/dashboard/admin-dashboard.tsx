'use client';

import { AreaChart } from '@/components/charts/area-chart';
import { AnimateIn, StaggerContainer, StaggerItem } from '@/components/ui/animate-in';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart3,
  CreditCard,
  Key,
  ScrollText,
  Activity,
} from 'lucide-react';
import Link from 'next/link';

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

interface ActivityItem {
  id: string;
  action: string;
  description: string;
  entityType: string | null;
  entityId: string | null;
  createdAt: string;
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

interface AdminDashboardProps {
  period: Period;
  setPeriod: (p: Period) => void;
  metrics: Metric[];
  chart: ChartData | null;
  activity: ActivityItem[];
  hasMoreActivity: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
}

export function AdminDashboard({
  period,
  setPeriod,
  metrics,
  chart,
  activity,
  hasMoreActivity,
  loadingMore,
  onLoadMore,
}: AdminDashboardProps) {
  const chartData = chart
    ? chart.labels.map((label, i) => ({
        label,
        value: chart.datasets[0]?.data[i] ?? 0,
      }))
    : [];

  // Lead metric is the first; supporting metrics fill smaller cells.
  const leadMetric = metrics[0];
  const supportingMetrics = metrics.slice(1, 4);

  return (
    <div className="space-y-6">
      {/* Header with period selector */}
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl tracking-tight">Dashboard</h1>
        <div className="flex rounded-lg border border-border bg-card p-0.5 text-sm">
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
       * (SaaS Starter family core paradigm). Lite tier keeps widgets simple:
       * lead metric, supporting metrics, sparkline-ish chart, activity stream,
       * quick actions. Pro/Enterprise will substitute heavier viz later.
       */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-6 md:auto-rows-[minmax(140px,auto)]">
        {/* Lead metric - large hero cell (3 cols, 2 rows) */}
        {leadMetric && (
          <AnimateIn className="md:col-span-3 md:row-span-2">
            <section
              aria-label={leadMetric.label}
              className="flex h-full flex-col rounded-xl border border-border bg-card p-6"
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

              {/* Inline sparkline chart */}
              <div className="mt-4 flex-1">
                <AreaChart data={chartData} />
              </div>
            </section>
          </AnimateIn>
        )}

        {/* Supporting metrics - asymmetric cluster (3 cols total, varied) */}
        <StaggerContainer staggerDelay={0.06} className="contents">
          {supportingMetrics.map((m, i) => (
            <StaggerItem
              key={m.name}
              className={
                // Asymmetric: first supporting metric spans 2 cols, rest 1 col on wider screens
                i === 0
                  ? 'md:col-span-3 md:row-span-1'
                  : 'md:col-span-3 md:row-span-1 lg:col-span-3'
              }
            >
              <section
                aria-label={m.label}
                className="flex h-full flex-col rounded-xl border border-border bg-card p-5"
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
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Activity feed - tall module (3 cols, 3 rows) */}
        <AnimateIn delay={0.2} className="md:col-span-3 md:row-span-3">
          <section
            aria-label="Recent activity"
            className="flex h-full flex-col rounded-xl border border-border bg-card p-6"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Recent activity
              </p>
              <Activity className="size-4 text-muted-foreground" />
            </div>
            <StaggerContainer staggerDelay={0.04} className="mt-4 flex-1 space-y-0 overflow-hidden">
              {activity.map((a) => (
                <StaggerItem
                  key={a.id}
                  className="flex items-start gap-3 border-b border-border/50 py-3 last:border-b-0"
                >
                  <span className="shrink-0 pt-0.5 font-mono text-xs text-muted-foreground">
                    {timeAgo(a.createdAt)}
                  </span>
                  <span className="font-mono text-xs text-primary">{a.action}</span>
                  <span className="truncate text-xs text-foreground">{a.description}</span>
                </StaggerItem>
              ))}
              {activity.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">No activity yet.</p>
              )}
            </StaggerContainer>
            {hasMoreActivity && (
              <button
                type="button"
                onClick={onLoadMore}
                disabled={loadingMore}
                className="mt-2 w-full border-t border-border/50 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loadingMore ? 'Loading...' : 'Load more'}
              </button>
            )}
          </section>
        </AnimateIn>

        {/* Quick actions - wide cell (3 cols, 1 row) */}
        <AnimateIn delay={0.3} className="md:col-span-3 md:row-span-1">
          <section
            aria-label="Quick actions"
            className="flex h-full flex-col rounded-xl border border-border bg-card p-5"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Quick actions
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                { href: '/analytics', icon: BarChart3, label: 'Analytics' },
                { href: '/billing', icon: CreditCard, label: 'Billing' },
                { href: '/settings?tab=integrations', icon: Key, label: 'API keys' },
                { href: '/audit-log', icon: ScrollText, label: 'Audit log' },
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
        </AnimateIn>
      </div>
    </div>
  );
}
