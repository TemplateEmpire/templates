'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import { Avatar } from './avatar';

// Sidebar widget showing mutual-connection-ranked suggested users.
// Follow button is inline — optimistic update + server confirm.

interface SuggestedUser {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  mutualFollowerCount: number;
}

interface SuggestedUsersProps {
  viewerId: string | null;
  limit?: number;
}

export function SuggestedUsers({ viewerId, limit = 5 }: SuggestedUsersProps) {
  const { isAuthenticated, fetchWithAuth } = useAuth();
  const [users, setUsers] = useState<SuggestedUser[]>([]);
  const [followed, setFollowed] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await fetchWithAuth(`/api/users/suggested?limit=${limit}`);
      if (!res.ok) return;
      const json = await res.json();
      const data = json.data ?? json;
      const list = Array.isArray(data) ? data : (data.users ?? []);
      setUsers(list as SuggestedUser[]);
    } catch {
      // Silent — widget is optional.
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, fetchWithAuth, limit]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- stable useCallback, auth-gated.
    load();
  }, [load]);

  const follow = async (id: string) => {
    setFollowed((prev) => new Set(prev).add(id));
    try {
      const res = await fetchWithAuth(`/api/users/${id}/follow`, { method: 'POST' });
      if (!res.ok && res.status !== 409) {
        setFollowed((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        toast.error('Could not follow');
      } else {
        toast.success('Following');
      }
    } catch {
      setFollowed((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  if (!viewerId || loading) {
    return (
      <div className="rounded-3xl border border-border/60 bg-card p-5">
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        <div className="mt-4 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="size-10 animate-pulse rounded-2xl bg-muted" />
              <div className="flex-1 space-y-1">
                <div className="h-3 w-24 animate-pulse rounded bg-muted" />
                <div className="h-2 w-16 animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (users.length === 0) return null;

  return (
    <div className="rounded-3xl border border-border/60 bg-card p-5">
      <h2 className="font-display text-lg font-semibold text-foreground">People to follow</h2>
      <p className="mt-1 mb-4 text-xs text-muted-foreground">
        People followed by the people you follow.
      </p>
      <ul className="space-y-4">
        {users.map((u) => (
          <li key={u.id} className="flex items-start gap-3">
            <Avatar
              id={u.id}
              name={u.name}
              avatarUrl={u.avatarUrl}
              size={40}
              linkTo={`/users/${u.id}`}
            />
            <div className="min-w-0 flex-1">
              <Link
                href={`/users/${u.id}`}
                className="block truncate text-sm font-medium text-foreground hover:underline"
              >
                {u.name}
              </Link>
              {u.bio && (
                <p className="line-clamp-2 text-xs text-muted-foreground">{u.bio}</p>
              )}
              {u.mutualFollowerCount > 0 && (
                <p className="mt-0.5 text-[10px] text-muted-foreground">
                  Followed by {u.mutualFollowerCount} {u.mutualFollowerCount === 1 ? 'person' : 'people'} you follow
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => follow(u.id)}
              aria-label={`${followed.has(u.id) ? 'Following' : 'Follow'} ${u.name}`}
              disabled={followed.has(u.id)}
              className="shrink-0 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-60"
            >
              {followed.has(u.id) ? 'Following' : 'Follow'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
