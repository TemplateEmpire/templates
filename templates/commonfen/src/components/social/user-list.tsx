'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { UserListItem } from './user-list-item';

// Shared paginated user list. Used by followers/following pages and anywhere
// else a cursor-paginated list of users is rendered. Lighter than useFeed
// because the API response shape is flat FollowUserSummary[] — no author
// enrichment needed, each row IS the user.

interface UserRow {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
}

interface UserListProps {
  endpoint: string;
  emptyLabel: string;
}

interface Page {
  users: UserRow[];
  nextCursor: string | null;
}

export function UserList({ endpoint, emptyLabel }: UserListProps) {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (nextCursor: string | null) => {
      try {
        const url = new URL(endpoint, window.location.origin);
        if (nextCursor) url.searchParams.set('cursor', nextCursor);
        const res = await fetchWithAuth(url.pathname + url.search);
        if (!res.ok) {
          setError('Failed to load');
          return;
        }
        const json = await res.json();
        const data = (json.data ?? json) as Page;
        setUsers((prev) =>
          nextCursor === null ? data.users : [...prev, ...data.users],
        );
        setCursor(data.nextCursor);
        setHasMore(data.nextCursor !== null);
      } catch {
        setError('Failed to load');
      } finally {
        setLoading(false);
      }
    },
    [endpoint, fetchWithAuth],
  );

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- stable useCallback, auth-gated.
    load(null);
  }, [authLoading, isAuthenticated, load]);

  const loadMore = () => {
    if (!cursor || loading) return;
    setLoading(true);
    load(cursor);
  };

  if (error) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{error}</p>;
  }

  if (users.length === 0 && !loading) {
    return (
      <div className="rounded-3xl border border-dashed border-border/60 p-10 text-center">
        <p className="text-sm text-muted-foreground">{emptyLabel}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {users.map((u) => (
        <UserListItem
          key={u.id}
          id={u.id}
          name={u.name}
          bio={u.bio}
          avatarUrl={u.avatarUrl}
        />
      ))}
      {hasMore && (
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            {loading ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  );
}
