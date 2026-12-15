'use client';

/**
 * RecentActivity — compact audit-log feed for the dashboard.
 *
 * Renders the last N audit_log rows joined to users, in a tight monospace
 * list. Polls every 30s. NOT to be confused with the entity-scoped
 * `<ActivityTimeline>` (Phase 3.7) which feeds off the `activities` table.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';

interface RecentRow {
  id: string;
  userId: string | null;
  userName: string | null;
  userEmail: string | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  createdAt: string;
}

const POLL_INTERVAL_MS = 30_000;

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 0) return 'just now';
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

function actorInitials(name: string | null, email: string | null): string {
  const source = name?.trim() || email?.trim() || '?';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase();
}

export function RecentActivity({ limit = 10 }: { limit?: number }) {
  const { fetchWithAuth, isAuthenticated } = useAuth();
  const [items, setItems] = useState<RecentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;

    async function load() {
      try {
        const res = await fetchWithAuth(`/api/admin/dashboard/recent-activity?limit=${limit}`);
        if (cancelled) return;
        if (!res.ok) {
          setError('Failed to load recent activity');
          return;
        }
        const body = (await res.json()) as { data: { items: RecentRow[] } };
        setItems(body.data.items);
        setError(null);
      } catch {
        if (!cancelled) setError('Failed to load recent activity');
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
  }, [isAuthenticated, fetchWithAuth, limit]);

  if (loading) {
    return (
      <div data-testid="recent-activity-loading" className="space-y-2 p-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-6 animate-pulse rounded bg-muted" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p data-testid="recent-activity-error" className="px-3 py-6 text-center text-sm text-muted-foreground">
        {error}
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <p data-testid="recent-activity-empty" className="px-3 py-6 text-center text-sm text-muted-foreground">
        No recent audit activity.
      </p>
    );
  }

  return (
    <div data-testid="recent-activity" className="divide-y divide-border/40">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-3 px-3 py-2 text-xs"
        >
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-medium text-muted-foreground">
            {actorInitials(item.userName, item.userEmail)}
          </span>
          <span className="w-12 shrink-0 font-mono text-muted-foreground">
            {timeAgo(item.createdAt)}
          </span>
          <span className="w-44 shrink-0 truncate font-mono text-primary">
            {item.action}
          </span>
          <span className="flex-1 truncate text-foreground">
            {item.userName ?? item.userEmail ?? 'system'}
            {item.entityType && (
              <span className="text-muted-foreground"> · {item.entityType}</span>
            )}
          </span>
        </div>
      ))}
      <Link
        href="/audit-log"
        className="block px-3 py-2 text-center text-[11px] text-muted-foreground transition-colors hover:text-foreground"
      >
        View full audit log →
      </Link>
    </div>
  );
}
