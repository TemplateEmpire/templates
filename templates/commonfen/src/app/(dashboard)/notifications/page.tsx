'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCheck } from 'lucide-react';
import { toast } from 'sonner';

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  readAt: string | null;
  createdAt: string;
}

const TYPE_COLORS: Record<string, 'default' | 'secondary' | 'warning' | 'destructive' | 'outline'> = {
  security: 'destructive',
  system: 'secondary',
  product: 'outline',
  marketing: 'secondary',
  social_follow: 'default',
  social_like: 'default',
  social_comment: 'default',
  social_reply: 'default',
  social_mention: 'default',
  social_repost: 'default',
};

const TYPE_LABELS: Record<string, string> = {
  security: 'security',
  system: 'system',
  product: 'product',
  marketing: 'marketing',
  social_follow: 'follow',
  social_like: 'like',
  social_comment: 'comment',
  social_reply: 'reply',
  social_mention: 'mention',
  social_repost: 'repost',
};

export default function NotificationsPage() {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth, logout } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [cursor, setCursor] = useState<string | undefined>();
  const cursorRef = useRef<string | undefined>(cursor);
  const [hasMore, setHasMore] = useState(false);
  const [filterUnread, setFilterUnread] = useState(false);

  // Keep cursorRef in sync with cursor state
  useEffect(() => {
    cursorRef.current = cursor;
  }, [cursor]);

  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (reset = false) => {
    if (authLoading || !isAuthenticated) return;

    try {
      setError(null);
      const params = new URLSearchParams({ limit: '20' });
      if (filterUnread) params.set('unread', 'true');
      if (!reset && cursorRef.current) params.set('cursor', cursorRef.current);

      const res = await fetchWithAuth(`/api/notifications?${params}`);
      if (res.status === 401) { await logout(); return; }
      if (res.ok) {
        const d = (await res.json()).data;
        if (reset) {
          setNotifications(d.items);
        } else {
          setNotifications((prev) => [...prev, ...d.items]);
        }
        setUnreadCount(d.unreadCount);
        setCursor(d.meta?.nextCursor ?? undefined);
        setHasMore(d.meta?.hasMore ?? false);
      } else {
        setError('Failed to load notifications');
      }
    } catch {
      setError('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, filterUnread, fetchWithAuth, logout]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Auth-gated filter-reset pattern: effect resets paging state when filterUnread changes, then re-fetches.
    setLoading(true);
    setCursor(undefined);
    fetchData(true);
  }, [authLoading, isAuthenticated, filterUnread, fetchData]);

  const markAllRead = async () => {
    const res = await fetchWithAuth('/api/notifications/read-all', { method: 'POST' });
    if (res.ok) {
      setNotifications((prev) => prev.map((n) => ({ ...n, readAt: n.readAt ?? new Date().toISOString() })));
      setUnreadCount(0);
    } else {
      const body = await res.json().catch(() => null);
      toast.error(body?.error?.message ?? 'Failed to mark all as read');
    }
  };

  const markRead = async (id: string) => {
    const res = await fetchWithAuth(`/api/notifications/${id}/read`, { method: 'PATCH' });
    if (res.ok) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, readAt: new Date().toISOString() } : n)),
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } else {
      const body = await res.json().catch(() => null);
      toast.error(body?.error?.message ?? 'Failed to mark notification as read');
    }
  };

  if (loading || authLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{error}</p>
        <button
          onClick={() => { setLoading(true); fetchData(true); }}
          className="mt-4 text-sm text-primary hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-2xl tracking-tight">
          Notifications
        </h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setFilterUnread(!filterUnread)}
            className={`rounded-md px-3 py-1 text-sm transition-colors ${
              filterUnread
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Unread ({unreadCount})
          </button>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <CheckCheck className="size-4" />
              Mark all read
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card">
        {notifications.length === 0 ? (
          <p className="px-4 py-12 text-center text-sm text-muted-foreground">
            {filterUnread ? 'No unread notifications.' : 'No notifications yet.'}
          </p>
        ) : (
          notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => !n.readAt && markRead(n.id)}
              className={`flex w-full items-start gap-4 border-b border-border/50 px-4 py-4 text-left transition-colors last:border-b-0 hover:bg-muted ${
                !n.readAt ? 'bg-primary/5' : ''
              }`}
            >
              {!n.readAt && (
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
              )}
              <div className={`flex-1 ${n.readAt ? 'pl-6' : ''}`}>
                <div className="flex items-center gap-2">
                  <Badge variant={TYPE_COLORS[n.type] ?? 'outline'} className="text-[10px]">
                    {TYPE_LABELS[n.type] ?? n.type}
                  </Badge>
                  <span className="text-sm font-medium text-foreground">{n.title}</span>
                </div>
                {n.body && (
                  <p className="mt-1 text-xs text-muted-foreground">{n.body}</p>
                )}
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                {new Date(n.createdAt).toLocaleDateString()}
              </span>
            </button>
          ))
        )}
        {hasMore && (
          <button
            onClick={() => fetchData()}
            className="w-full border-t border-border py-3 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Load more
          </button>
        )}
      </div>
    </div>
  );
}
