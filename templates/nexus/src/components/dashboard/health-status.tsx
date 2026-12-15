'use client';

/**
 * HealthStatus — system-health tile.
 *
 * Polls `/api/admin/dashboard/health` every 30s and renders one row per
 * dependency. Status dots are colour-coded; latency is rendered when known.
 */
import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';

type HealthState = 'ok' | 'slow' | 'down' | 'not_configured';

interface HealthRow {
  key: 'database' | 'email' | 'storage';
  label: string;
  status: HealthState;
  latencyMs: number | null;
  detail: string | null;
}

interface HealthSummary {
  checks: HealthRow[];
  overall: HealthState;
  checkedAt: string;
}

const POLL_INTERVAL_MS = 30_000;

const STATUS_DOT: Record<HealthState, string> = {
  ok: 'bg-secondary',
  slow: 'bg-warning',
  down: 'bg-destructive',
  not_configured: 'bg-muted-foreground/40',
};

const STATUS_LABEL: Record<HealthState, string> = {
  ok: 'OK',
  slow: 'Slow',
  down: 'Down',
  not_configured: 'Not configured',
};

export function HealthStatus() {
  const { fetchWithAuth, isAuthenticated } = useAuth();
  const [summary, setSummary] = useState<HealthSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;

    async function load() {
      try {
        const res = await fetchWithAuth('/api/admin/dashboard/health');
        if (cancelled) return;
        if (!res.ok) {
          setError('Failed to load health');
          return;
        }
        const body = (await res.json()) as { data: HealthSummary };
        setSummary(body.data);
        setError(null);
      } catch {
        if (!cancelled) setError('Failed to load health');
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
      <div data-testid="health-status-loading" className="rounded-md border border-border p-3">
        <div className="mb-2 h-3 w-20 animate-pulse rounded bg-muted" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="my-1.5 flex items-center justify-between">
            <div className="h-3 w-24 animate-pulse rounded bg-muted" />
            <div className="h-3 w-12 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div data-testid="health-status-error" className="rounded-md border border-border p-3 text-sm text-muted-foreground">
        {error ?? 'Health unavailable.'}
      </div>
    );
  }

  return (
    <div
      data-testid="health-status"
      className="rounded-md border border-border bg-card/40 p-3 font-mono text-xs"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          System health
        </span>
        <span className={`size-2 rounded-full ${STATUS_DOT[summary.overall]}`} aria-hidden />
      </div>
      <ul className="space-y-1.5">
        {summary.checks.map((c) => (
          <li
            key={c.key}
            className="flex items-center justify-between gap-2"
            data-testid={`health-check-${c.key}`}
          >
            <span className="flex items-center gap-2 text-foreground">
              <span
                className={`size-2 shrink-0 rounded-full ${STATUS_DOT[c.status]}`}
                aria-hidden="true"
              />
              {c.label}
            </span>
            <span className="tabular-nums text-muted-foreground">
              {c.status === 'not_configured'
                ? 'n/c'
                : c.latencyMs !== null
                  ? `${c.latencyMs}ms`
                  : STATUS_LABEL[c.status]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
