'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { PostCard } from '@/components/social/post-card';
import { SuggestedUsers } from '@/components/social/suggested-users';
import { useFeed, type Author } from '@/components/social/use-feed';

function parseJwtUserId(token: string | null): string | null {
  if (!token) return null;
  try {
    const payload = JSON.parse(
      atob(token.split('.')[1]?.replace(/-/g, '+').replace(/_/g, '/') ?? ''),
    );
    return typeof payload.userId === 'string' ? payload.userId : null;
  } catch {
    return null;
  }
}

export default function ExplorePage() {
  const { isLoading: authLoading, isAuthenticated, accessToken, fetchWithAuth } = useAuth();
  const viewerId = parseJwtUserId(accessToken);

  const [viewer, setViewer] = useState<Author | null>(null);

  const {
    posts,
    loading: feedLoading,
    hasMore,
    error,
    loadMore,
    updatePost,
    removePost,
  } = useFeed({ endpoint: '/api/feed/explore', requireAuth: false });

  const loadViewer = useCallback(async () => {
    if (authLoading || !isAuthenticated || !viewerId) return;
    try {
      const res = await fetchWithAuth(`/api/users/${viewerId}/profile`);
      if (res.ok) {
        const json = await res.json();
        setViewer((json.data ?? json) as Author);
      }
    } catch {
      // Silent — viewer data is optional on Explore.
    }
  }, [authLoading, isAuthenticated, viewerId, fetchWithAuth]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- stable useCallback, auth-gated.
    loadViewer();
  }, [loadViewer]);

  return (
    <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-6">
        <div>
          <h1 className="font-display text-2xl leading-tight tracking-tight text-foreground sm:text-3xl">Explore</h1>
          <p className="mt-1 text-sm text-muted-foreground">Public posts from the whole community.</p>
        </div>

        {error ? (
          <p className="py-8 text-center text-sm text-muted-foreground">{error}</p>
        ) : posts.length === 0 && !feedLoading ? (
          <div className="rounded-3xl border border-dashed border-border/60 p-10 text-center">
            <p className="font-display text-lg text-foreground">
              Nothing public yet.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Public posts from members appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                viewerId={viewerId}
                onPatch={updatePost}
                onDelete={removePost}
              />
            ))}

            {hasMore && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={feedLoading}
                  className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                >
                  {feedLoading ? 'Loading…' : 'Load more'}
                </button>
              </div>
            )}

            {!hasMore && posts.length > 0 && (
              <p className="pt-4 text-center text-xs text-muted-foreground">
                You&rsquo;ve reached the end.
              </p>
            )}
          </div>
        )}
      </div>

      {viewer && (
        <aside className="hidden lg:block">
          <SuggestedUsers viewerId={viewerId} />
        </aside>
      )}
    </div>
  );
}
