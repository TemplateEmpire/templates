'use client';

/**
 * ActionBreakdown — horizontal bar chart of top-N audit actions over the
 * last N days, plus an 'Other' bucket for the long tail. Each bar is a
 * link into the audit log filtered to that action.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';

interface BreakdownRow {
  action: string;
  count: number;
}

interface BreakdownResponse {
  rows: BreakdownRow[];
  total: number;
}

export function ActionBreakdown({ days = 7 }: { days?: number }) {
  const { fetchWithAuth, isAuthenticated } = useAuth();
  const [data, setData] = useState<BreakdownResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;

    async function load() {
      try {
        const res = await fetchWithAuth(
          `/api/admin/dashboard/action-breakdown?days=${days}&topN=8`,
        );
        if (cancelled) return;
        if (!res.ok) {
          setError('Failed to load action breakdown');
          return;
        }
        const body = (await res.json()) as { data: BreakdownResponse };
        setData(body.data);
        setError(null);
      } catch {
        if (!cancelled) setError('Failed to load action breakdown');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, fetchWithAuth, days]);

  if (loading) {
    return (
      <div data-testid="action-breakdown-loading" className="space-y-2 p-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-4 animate-pulse rounded bg-muted" />
        ))}
      </div>
    );
  }

  if (error || !data) {
    return (
      <p data-testid="action-breakdown-error" className="px-3 py-6 text-center text-sm text-muted-foreground">
        {error ?? 'No data.'}
      </p>
    );
  }

  if (data.rows.length === 0) {
    return (
      <p data-testid="action-breakdown-empty" className="px-3 py-6 text-center text-sm text-muted-foreground">
        No audit events in the last {days} days.
      </p>
    );
  }

  const max = Math.max(...data.rows.map((r) => r.count));

  return (
    <div data-testid="action-breakdown" className="space-y-2">
      {data.rows.map((row) => {
        const pct = max > 0 ? (row.count / max) * 100 : 0;
        const sharePct = data.total > 0 ? (row.count / data.total) * 100 : 0;
        const isOther = row.action === 'other';
        const shareLabel = sharePct.toFixed(1);
        const content = (
          <div className="group flex items-center gap-3 py-1.5">
            <span className="w-44 shrink-0 truncate font-mono text-xs text-foreground">
              {row.action}
            </span>
            <div className="relative h-2 flex-1 overflow-hidden rounded-sm bg-muted">
              <div
                className={`absolute inset-y-0 left-0 ${isOther ? 'bg-muted-foreground/40' : 'bg-primary'} transition-[width] group-hover:opacity-90`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="w-20 shrink-0 text-right tabular-nums text-xs text-muted-foreground">
              {row.count.toLocaleString()}
              <span className="ml-1 text-[10px]">({shareLabel}%)</span>
            </span>
          </div>
        );

        return isOther ? (
          <div key={row.action}>{content}</div>
        ) : (
          <Link
            key={row.action}
            href={`/audit-log?actions=${encodeURIComponent(row.action)}`}
            className="block rounded-sm transition-colors hover:bg-muted/40"
            aria-label={`Filter audit log by ${row.action} ${row.count.toLocaleString()} (${shareLabel}%). ${row.action} ${row.count.toLocaleString()} (${shareLabel}%)`}
          >
            {content}
          </Link>
        );
      })}
    </div>
  );
}
