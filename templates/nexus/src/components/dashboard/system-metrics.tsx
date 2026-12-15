'use client';

/**
 * SystemMetrics — admin command-center top strip.
 *
 * Renders 4 KPI tiles in a single horizontal strip with vertical separators.
 * No card chrome by design so data density stays high.
 * Polls `/api/admin/dashboard/metrics` every 60s for live numbers.
 */
import { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

interface SystemMetric {
  key: 'total_users' | 'active_sessions' | 'audit_events_24h' | 'storage_used';
  label: string;
  value: number;
  formatted: string;
  delta: number | null;
  deltaLabel: string | null;
  direction: 'up' | 'down' | 'flat' | null;
}

const POLL_INTERVAL_MS = 60_000;

export function SystemMetrics() {
  const { fetchWithAuth, isAuthenticated } = useAuth();
  const [metrics, setMetrics] = useState<SystemMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;

    async function load() {
      try {
        const res = await fetchWithAuth('/api/admin/dashboard/metrics');
        if (cancelled) return;
        if (!res.ok) {
          setError('Failed to load metrics');
          return;
        }
        const body = (await res.json()) as { data: { metrics: SystemMetric[] } };
        setMetrics(body.data.metrics);
        setError(null);
      } catch {
        if (!cancelled) setError('Failed to load metrics');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    const id = setInterval(load, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [isAuthenticated, fetchWithAuth]);

  if (loading) {
    return (
      <div data-testid="system-metrics-loading" className="flex flex-wrap items-stretch gap-x-8 gap-y-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="min-w-[160px] flex-1">
            <div className="h-3 w-24 animate-pulse rounded bg-muted" />
            <div className="mt-2 h-7 w-32 animate-pulse rounded bg-muted" />
            <div className="mt-1 h-3 w-20 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  if (error || metrics.length === 0) {
    return (
      <p data-testid="system-metrics-error" className="text-sm text-muted-foreground">
        {error ?? 'No metric data available.'}
      </p>
    );
  }

  return (
    <div data-testid="system-metrics" className="flex flex-wrap items-stretch divide-x divide-border">
      {metrics.map((m, i) => (
        <div
          key={m.key}
          className={`min-w-[180px] flex-1 ${i === 0 ? 'pl-0 pr-6' : 'px-6'}`}
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
            {m.label}
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums leading-tight text-foreground">
            {m.formatted}
          </p>
          {m.deltaLabel ? (
            <div className="mt-0.5 flex items-center gap-1 text-[11px]">
              {m.direction === 'up' ? (
                <ArrowUpRight className="size-3 text-secondary" />
              ) : m.direction === 'down' ? (
                <ArrowDownRight className="size-3 text-destructive" />
              ) : (
                <Minus className="size-3 text-muted-foreground" />
              )}
              <span
                className={
                  m.direction === 'up'
                    ? 'text-secondary'
                    : m.direction === 'down'
                      ? 'text-destructive'
                      : 'text-muted-foreground'
                }
              >
                {m.deltaLabel}
              </span>
            </div>
          ) : (
            <div className="mt-0.5 h-[14px]" />
          )}
        </div>
      ))}
    </div>
  );
}
