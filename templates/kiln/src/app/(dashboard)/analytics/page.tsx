'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { DonutChart } from '@/components/charts/donut-chart';
import { Download, ArrowUpDown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

type Period = '7d' | '30d' | '90d' | 'custom';

interface Overview {
  pageViews: number;
  uniqueVisitors: number;
  sessions: number;
  avgSessionDuration: number;
  bounceRate: number;
  previousPeriod: {
    pageViews: number;
    uniqueVisitors: number;
    sessions: number;
  };
}

interface Source {
  name: string;
  visits: number;
  percentage: number;
}

interface PageRow {
  path: string;
  views: number;
  uniqueVisitors: number;
  avgTimeSeconds: number;
}

function pctChange(current: number, previous: number) {
  if (previous === 0) return current > 0 ? '+100%' : '0%';
  const pct = Math.round(((current - previous) / previous) * 100);
  return pct >= 0 ? `+${pct}%` : `${pct}%`;
}

function toRangeStart(date: string) {
  return new Date(`${date}T00:00:00.000Z`).toISOString();
}

function toRangeEnd(date: string) {
  return new Date(`${date}T23:59:59.999Z`).toISOString();
}

function buildRangeQuery(period: Period, start: string, end: string) {
  const params = new URLSearchParams({ period });
  if (period === 'custom') {
    params.set('start', toRangeStart(start));
    params.set('end', toRangeEnd(end));
  }
  return params;
}

export default function AnalyticsPage() {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth, logout } = useAuth();
  const [period, setPeriod] = useState<Period>('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [overview, setOverview] = useState<Overview | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [pages, setPages] = useState<PageRow[]>([]);
  const [sortField, setSortField] = useState<'views' | 'visitors' | 'avgTime'>('views');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (authLoading || !isAuthenticated) return;
    if (period === 'custom' && (!customStart || !customEnd)) {
      setLoading(false);
      setError(null);
      setOverview(null);
      setSources([]);
      setPages([]);
      return;
    }

    try {
      setError(null);
      setLoading(true);
      const rangeParams = buildRangeQuery(period, customStart, customEnd);
      const pagesParams = new URLSearchParams(rangeParams);
      pagesParams.set('sort', sortField);
      pagesParams.set('order', sortOrder);
      pagesParams.set('limit', '10');

      const [overviewRes, sourcesRes, pagesRes] = await Promise.all([
        fetchWithAuth(`/api/analytics/overview?${rangeParams}`),
        fetchWithAuth(`/api/analytics/sources?${rangeParams}`),
        fetchWithAuth(`/api/analytics/pages?${pagesParams}`),
      ]);

      if (overviewRes.status === 401) {
        await logout();
        return;
      }

      if (overviewRes.status === 403) {
        setError('You do not have access to this analytics view');
        return;
      }

      if (overviewRes.ok) setOverview((await overviewRes.json()).data);
      if (sourcesRes.ok) setSources((await sourcesRes.json()).data.sources);
      if (pagesRes.ok) setPages((await pagesRes.json()).data.pages);
    } catch {
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  }, [
    authLoading,
    isAuthenticated,
    period,
    customStart,
    customEnd,
    sortField,
    sortOrder,
    fetchWithAuth,
    logout,
  ]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Auth-gated client fetch pattern: effect triggers only after auth resolves; fetchData is a stable useCallback.
    fetchData();
  }, [authLoading, isAuthenticated, fetchData]);

  const handleExport = async () => {
    if (period === 'custom' && (!customStart || !customEnd)) {
      toast.error('Choose a start and end date before exporting');
      return;
    }

    setExporting(true);
    try {
      const rangeParams = buildRangeQuery(period, customStart, customEnd);
      const res = await fetchWithAuth(`/api/analytics/export?${rangeParams}`);
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        toast.error(body?.error?.message ?? 'Failed to export analytics');
        return;
      }
      const csv = await res.text();
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download =
        period === 'custom'
          ? `analytics-${customStart}-to-${customEnd}.csv`
          : `analytics-${period}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to export analytics');
    } finally {
      setExporting(false);
    }
  };

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  if (loading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{error}</p>
        <button
          type="button"
          onClick={fetchData}
          className="mt-4 min-h-10 px-4 text-sm text-primary hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  const donutData = sources.map((s) => ({ name: s.name, value: s.visits }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-2xl tracking-tight">Analytics</h1>
        <div className="flex flex-col gap-3 sm:items-end">
          <div className="flex flex-wrap items-center justify-end gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={exporting || (period === 'custom' && (!customStart || !customEnd))}
            >
              {exporting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Download className="size-4" />
              )}
              {exporting ? 'Exporting...' : 'Export CSV'}
            </Button>
            <div className="flex rounded-lg border border-border bg-card p-0.5 text-sm">
              {(['7d', '30d', '90d', 'custom'] as Period[]).map((p) => (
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
                  {p === 'custom' ? 'Custom' : p}
                </button>
              ))}
            </div>
          </div>
          {period === 'custom' && (
            <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
              <label
                htmlFor="analytics-custom-start"
                className="flex items-center gap-2 text-muted-foreground"
              >
                Start
                <input
                  id="analytics-custom-start"
                  type="date"
                  value={customStart}
                  onChange={(event) => setCustomStart(event.target.value)}
                  className="rounded-md border border-border bg-card px-3 py-1 text-foreground"
                />
              </label>
              <label
                htmlFor="analytics-custom-end"
                className="flex items-center gap-2 text-muted-foreground"
              >
                End
                <input
                  id="analytics-custom-end"
                  type="date"
                  value={customEnd}
                  min={customStart || undefined}
                  onChange={(event) => setCustomEnd(event.target.value)}
                  className="rounded-md border border-border bg-card px-3 py-1 text-foreground"
                />
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Overview metrics — inline strip */}
      {overview && (
        <div className="flex flex-wrap items-start gap-8 border-b border-border pb-6">
          {[
            {
              label: 'Page Views',
              value: overview.pageViews,
              prev: overview.previousPeriod.pageViews,
            },
            {
              label: 'Visitors',
              value: overview.uniqueVisitors,
              prev: overview.previousPeriod.uniqueVisitors,
            },
            { label: 'Sessions', value: overview.sessions, prev: overview.previousPeriod.sessions },
            { label: 'Bounce Rate', value: overview.bounceRate, prev: 0, suffix: '%' },
          ].map((m, i, arr) => (
            <div key={m.label} className="flex items-start gap-8">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {m.label}
                </p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                  {m.suffix ? `${m.value}${m.suffix}` : m.value.toLocaleString()}
                </p>
                {m.prev > 0 && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {pctChange(m.value, m.prev)} vs prior
                  </p>
                )}
              </div>
              {i < arr.length - 1 && <div className="hidden h-14 w-px bg-border lg:block" />}
            </div>
          ))}
        </div>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
        {/* Traffic over time — we reuse overview data as a simple indicator */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-4 text-sm font-medium text-muted-foreground">Traffic Sources</h3>
          <DonutChart data={donutData} />
        </div>

        {/* Source breakdown table */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-4 text-sm font-medium text-muted-foreground">Sources</h3>
          <div className="space-y-3">
            {sources.map((s) => (
              <div key={s.name} className="flex items-center justify-between">
                <span className="text-sm text-foreground capitalize">{s.name}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm tabular-nums text-muted-foreground">{s.visits}</span>
                  <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      /* dynamic width: calculated from s.percentage at runtime */
                      style={{ width: `${s.percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top pages table */}
      <div>
        <h2 className="mb-4 text-sm font-medium text-muted-foreground">Top Pages</h2>
        {/* Mobile cards */}
        <div className="space-y-2 md:hidden">
          {pages.map((p) => (
            <div key={p.path} className="rounded-xl border border-border bg-card p-4">
              <p className="font-mono text-sm text-foreground">{p.path}</p>
              <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                <div>
                  <span className="block font-medium text-foreground">{p.views}</span>Views
                </div>
                <div>
                  <span className="block font-medium text-foreground">{p.uniqueVisitors}</span>
                  Visitors
                </div>
                <div>
                  <span className="block font-medium text-foreground">{p.avgTimeSeconds}s</span>Avg.
                  Time
                </div>
              </div>
            </div>
          ))}
          {pages.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No data for this period.
            </p>
          )}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Path</th>
                {(['views', 'visitors', 'avgTime'] as const).map((col) => (
                  <th key={col} className="px-4 py-3 text-right font-medium text-muted-foreground">
                    <button
                      type="button"
                      onClick={() => toggleSort(col)}
                      className="inline-flex min-h-10 items-center gap-1 px-2 transition-colors hover:text-foreground"
                    >
                      {col === 'avgTime' ? 'Avg. Time' : col.charAt(0).toUpperCase() + col.slice(1)}
                      <ArrowUpDown className="size-3" />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pages.map((p) => (
                <tr key={p.path} className="border-b border-border/50 last:border-b-0">
                  <td className="px-4 py-3 font-mono text-foreground">{p.path}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                    {p.views}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                    {p.uniqueVisitors}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                    {p.avgTimeSeconds}s
                  </td>
                </tr>
              ))}
              {pages.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    No data for this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
