'use client';

/**
 * `LoginActivityTimeline` — user-scoped login / logout / failed-login feed
 * (Phase 4 B2).
 *
 * Distinct from the Phase 3.7 `ActivityTimeline` primitive — this consumes
 * `audit_log` rows (compliance trail), not the `activities` table (entity-
 * scoped event feed). Same visual rhythm (day grouping, time stamps), much
 * smaller surface — no SSE, no "load more", just the most recent N entries.
 */
import { useEffect, useState } from 'react';
import type { LoginActivityEntry } from './types';
import { cn } from '@/lib/utils';

const ACTION_LABELS: Record<string, string> = {
  'user.login': 'Signed in',
  'user.login_failed': 'Failed sign-in attempt',
  'user.logout': 'Signed out',
};

export interface LoginActivityTimelineProps {
  userId: string;
  fetchWithAuth: (input: string, init?: RequestInit) => Promise<Response>;
  limit?: number;
  refreshKey?: number;
}

export function LoginActivityTimeline(props: LoginActivityTimelineProps) {
  const { userId, fetchWithAuth, limit = 30, refreshKey } = props;
  const [items, setItems] = useState<LoginActivityEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- entity/refresh reset pattern: clear stale rows before re-fetching, mirroring (dashboard)/audit-log.
    setItems(null);
    setError(null);

    fetchWithAuth(`/api/admin/users/${userId}/login-activity?limit=${limit}`)
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as
            | { error?: { message?: string } }
            | null;
          setError(body?.error?.message ?? 'Failed to load activity');
          return;
        }
        const json = (await res.json()) as { data: { items: LoginActivityEntry[] } };
        setItems(json.data.items);
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load activity');
      });

    return () => {
      cancelled = true;
    };
  }, [userId, limit, fetchWithAuth, refreshKey]);

  if (error) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {error}
      </p>
    );
  }

  if (items === null) {
    return <p className="text-sm text-muted-foreground">Loading activity…</p>;
  }

  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">No login activity yet.</p>;
  }

  const groups = groupByDay(items);
  return (
    <ol className="flex flex-col gap-4">
      {groups.map((group) => (
        <li key={group.label}>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {group.label}
          </h4>
          <ul className="flex flex-col gap-2">
            {group.items.map((item) => (
              <li
                key={item.id}
                className="rounded border border-border/60 bg-card/50 px-3 py-2 text-sm"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className={cn(
                      'font-medium',
                      item.action === 'user.login_failed' && 'text-destructive',
                    )}
                  >
                    {ACTION_LABELS[item.action] ?? item.action}
                  </span>
                  <time
                    dateTime={item.createdAt}
                    className="text-xs text-muted-foreground"
                  >
                    {formatTime(item.createdAt)}
                  </time>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {item.ipAddress ?? 'Unknown IP'}
                  {item.userAgent && ` · ${truncate(item.userAgent, 60)}`}
                </p>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

interface DayGroup {
  label: string;
  items: LoginActivityEntry[];
}

function groupByDay(items: LoginActivityEntry[]): DayGroup[] {
  const map = new Map<string, LoginActivityEntry[]>();
  const order: string[] = [];
  for (const item of items) {
    const key = dayKey(item.createdAt);
    let bucket = map.get(key);
    if (!bucket) {
      bucket = [];
      map.set(key, bucket);
      order.push(key);
    }
    bucket.push(item);
  }
  return order.map((key) => ({ label: dayLabel(key), items: map.get(key) ?? [] }));
}

function dayKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function dayLabel(key: string): string {
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  if (key === todayKey) return 'Today';
  const y = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const yKey = `${y.getFullYear()}-${pad(y.getMonth() + 1)}-${pad(y.getDate())}`;
  if (key === yKey) return 'Yesterday';
  const [yr, m, d] = key.split('-').map((p) => Number.parseInt(p, 10));
  if (!yr || !m || !d) return key;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${pad(d)} ${months[m - 1]} ${yr}`;
}

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function truncate(s: string, max: number): string {
  return s.length <= max ? s : `${s.slice(0, max - 1)}…`;
}
