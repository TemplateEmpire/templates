'use client';

/**
 * `ActivityTimeline` — entity-scoped activity feed primitive (Phase 3.7).
 *
 * Templates compose against this — a project board renders project /
 * task event logs, a CRM would render contact or deal timelines. Each
 * supplies a `renderers` map keyed by activity `type` and an optional
 * `defaultRenderer` for unknown types.
 *
 * Behaviour:
 * - Initial fetch via `GET /api/activities/<entityType>/<entityId>?limit=N`.
 * - When `liveUpdates !== false` (default true) it subscribes to the SSE
 *   stream at `/api/activities/<entityType>/<entityId>/stream` and prepends
 *   incoming events. Duplicates (same id) are de-duped client-side.
 * - "Load more" walks the cursor (`before=<oldest createdAt>`). Stops when
 *   the server reports `hasMore: false`.
 * - Groups items by day: "Today", "Yesterday", or `dd MMM yyyy`.
 *
 * Renderer contract:
 * - `renderers[activity.type]` wins if present.
 * - else `defaultRenderer(activity)` if supplied.
 * - else the built-in fallback (see `BuiltInRenderer`).
 *
 * The component is render-prop heavy on purpose — the base ships zero domain
 * vocabulary (no "deals", "tasks", etc.) so each app's wording lives at
 * the app layer and stays easy to translate / restyle.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useEventStream } from '@/components/events/useEventStream';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';
import type { ActivityRecord } from '@/services/activity.service';

const DEFAULT_LIMIT = 50;

export interface ActivityTimelineProps {
  entityType: string;
  entityId: string;
  /** Per-template renderers keyed by activity `type`. */
  renderers?: Record<string, (activity: ActivityRecord) => ReactNode>;
  /** Fallback when no renderer matches. */
  defaultRenderer?: (activity: ActivityRecord) => ReactNode;
  /** Subscribe to the SSE stream for live updates. Default `true`. */
  liveUpdates?: boolean;
  /** Initial page size + page size for "Load more". Default 50. */
  limit?: number;
  /** Optional class on the outermost wrapper. */
  className?: string;
}

interface TimelineApiResponse {
  items: ActivityRecord[];
  hasMore: boolean;
}

interface WrappedTimelineApiResponse {
  data: TimelineApiResponse;
}

interface LoadState {
  loading: boolean;
  error: string | null;
}

export function ActivityTimeline(props: ActivityTimelineProps): ReactNode {
  const {
    entityType,
    entityId,
    renderers,
    defaultRenderer,
    liveUpdates = true,
    limit = DEFAULT_LIMIT,
    className,
  } = props;

  const [items, setItems] = useState<ActivityRecord[]>([]);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [load, setLoad] = useState<LoadState>({ loading: true, error: null });
  const { fetchWithAuth } = useAuth();

  // Track ids seen so duplicate SSE deliveries (e.g. after reconnect + replay)
  // never produce duplicate timeline rows.
  const seenIdsRef = useRef<Set<string>>(new Set());

  const baseUrl = useMemo(
    () => `/api/activities/${encodeURIComponent(entityType)}/${encodeURIComponent(entityId)}`,
    [entityType, entityId],
  );

  const fetchPage = useCallback(
    async (cursor: string | null) => {
      const params = new URLSearchParams();
      params.set('limit', String(limit));
      if (cursor) params.set('before', cursor);
      const res = await fetchWithAuth(`${baseUrl}?${params.toString()}`);
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
        throw new Error(body?.error?.message ?? `Request failed (${res.status})`);
      }
      return normalizeTimelineResponse(await res.json());
    },
    [baseUrl, fetchWithAuth, limit],
  );

  // Initial load + reload when entity changes.
  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- entity-change reset pattern: clears stale rows and flips back to loading before re-fetching, mirroring (dashboard)/audit-log.
    setLoad({ loading: true, error: null });
    seenIdsRef.current = new Set();

    fetchPage(null)
      .then((page) => {
        if (cancelled) return;
        for (const item of page.items) seenIdsRef.current.add(item.id);
        setItems(page.items);
        setHasMore(page.hasMore);
        setLoad({ loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoad({ loading: false, error: err instanceof Error ? err.message : 'Failed to load' });
      });

    return () => {
      cancelled = true;
    };
  }, [fetchPage]);

  // Live updates via SSE.
  const onEvent = useCallback((event: ActivityRecord) => {
    if (seenIdsRef.current.has(event.id)) return;
    seenIdsRef.current.add(event.id);
    setItems((prev) => [event, ...prev]);
  }, []);

  useEventStream<ActivityRecord>({
    url: `${baseUrl}/stream`,
    onEvent,
    enabled: liveUpdates,
  });

  // "Load more" handler.
  const onLoadMore = useCallback(async () => {
    const oldest = items[items.length - 1];
    if (!oldest) return;
    setLoad((s) => ({ loading: true, error: s.error }));
    try {
      const page = await fetchPage(oldest.createdAt);
      setItems((prev) => {
        const next = [...prev];
        for (const item of page.items) {
          if (seenIdsRef.current.has(item.id)) continue;
          seenIdsRef.current.add(item.id);
          next.push(item);
        }
        return next;
      });
      setHasMore(page.hasMore);
      setLoad({ loading: false, error: null });
    } catch (err) {
      setLoad({ loading: false, error: err instanceof Error ? err.message : 'Failed to load more' });
    }
  }, [fetchPage, items]);

  const groups = useMemo(() => groupByDay(items), [items]);

  if (load.loading && items.length === 0) {
    return (
      <div className={cn('text-sm text-muted-foreground', className)} role="status" aria-live="polite">
        Loading activity…
      </div>
    );
  }

  if (load.error && items.length === 0) {
    return (
      <div className={cn('text-sm text-destructive', className)} role="alert">
        {load.error}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className={cn('text-sm text-muted-foreground', className)}>
        No activity yet.
      </div>
    );
  }

  return (
    <section className={cn('flex flex-col gap-6', className)} aria-label="Activity timeline">
      {groups.map((group) => (
        <div key={group.label} className="flex flex-col gap-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {group.label}
          </h3>
          <ol className="flex flex-col gap-3">
            {group.items.map((activity) => (
              <li key={activity.id} className="flex flex-col gap-1 rounded border border-border/60 bg-card/50 px-4 py-3">
                <div className="text-sm">
                  {renderActivity(activity, renderers, defaultRenderer)}
                </div>
                <time
                  dateTime={activity.createdAt}
                  className="text-xs text-muted-foreground"
                >
                  {formatTime(activity.createdAt)}
                </time>
              </li>
            ))}
          </ol>
        </div>
      ))}

      {hasMore && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={load.loading}
            className="rounded border border-border px-3 py-1 text-sm hover:bg-muted disabled:opacity-50"
          >
            {load.loading ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}

      {load.error && items.length > 0 && (
        <div role="alert" className="text-sm text-destructive">
          {load.error}
        </div>
      )}
    </section>
  );
}

// ─── Renderer dispatch ──────────────────────────────────

function normalizeTimelineResponse(payload: unknown): TimelineApiResponse {
  const candidate = isWrappedTimelineResponse(payload) ? payload.data : payload;
  if (!isTimelineResponse(candidate)) {
    throw new Error('Activity timeline response was not readable');
  }
  return candidate;
}

function isWrappedTimelineResponse(value: unknown): value is WrappedTimelineApiResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'data' in value &&
    isTimelineResponse(value.data)
  );
}

function isTimelineResponse(value: unknown): value is TimelineApiResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'items' in value &&
    Array.isArray(value.items) &&
    'hasMore' in value &&
    typeof value.hasMore === 'boolean'
  );
}

function renderActivity(
  activity: ActivityRecord,
  renderers: Record<string, (a: ActivityRecord) => ReactNode> | undefined,
  fallback: ((a: ActivityRecord) => ReactNode) | undefined,
): ReactNode {
  const custom = renderers?.[activity.type];
  if (custom) return custom(activity);
  if (fallback) return fallback(activity);
  return BuiltInRenderer(activity);
}

/**
 * Default renderer covering the most common verbs. Templates can
 * extend or override per-type via the `renderers` prop. The wording is
 * deliberately neutral — domain-specific phrasing belongs in the app
 * layer.
 */
function BuiltInRenderer(activity: ActivityRecord): ReactNode {
  const actor = activity.userName ?? 'Someone';
  if (activity.title) return <span>{activity.title}</span>;

  const payload = activity.payload ?? {};
  switch (activity.type) {
    case 'created':
      return <span>{actor} created this {activity.entityType}.</span>;
    case 'updated': {
      const field = typeof payload.field === 'string' ? payload.field : null;
      const from = stringify(payload.from);
      const to = stringify(payload.to);
      if (field && from && to) {
        return <span>{actor} updated {field} from {from} to {to}.</span>;
      }
      return <span>{actor} updated this {activity.entityType}.</span>;
    }
    case 'commented': {
      const text = typeof payload.text === 'string' ? payload.text : null;
      return text ? <span>{actor} commented: &ldquo;{text}&rdquo;</span> : <span>{actor} commented.</span>;
    }
    case 'status_changed': {
      const to = stringify(payload.to);
      return to ? <span>{actor} changed status to {to}.</span> : <span>{actor} changed status.</span>;
    }
    case 'note_added':
      return <span>{actor} added a note.</span>;
    default:
      return <span>{actor} {humaniseType(activity.type)}.</span>;
  }
}

function stringify(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return null;
}

function humaniseType(type: string): string {
  return type.replace(/[._]/g, ' ');
}

// ─── Day grouping ───────────────────────────────────────

interface DayGroup {
  label: string;
  items: ActivityRecord[];
}

function groupByDay(items: ActivityRecord[]): DayGroup[] {
  const groups = new Map<string, ActivityRecord[]>();
  const order: string[] = [];

  for (const item of items) {
    const key = dayKey(item.createdAt);
    let bucket = groups.get(key);
    if (!bucket) {
      bucket = [];
      groups.set(key, bucket);
      order.push(key);
    }
    bucket.push(item);
  }

  return order.map((key) => ({
    label: dayLabel(key),
    items: groups.get(key) ?? [],
  }));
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
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const yKey = `${yesterday.getFullYear()}-${pad(yesterday.getMonth() + 1)}-${pad(yesterday.getDate())}`;
  if (key === yKey) return 'Yesterday';
  const [y, m, d] = key.split('-').map((part) => Number.parseInt(part, 10));
  if (!y || !m || !d) return key;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${pad(d)} ${months[m - 1]} ${y}`;
}

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}
