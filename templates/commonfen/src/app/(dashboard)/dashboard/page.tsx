'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PostComposer } from '@/components/social/post-composer';
import { SuggestedUsers } from '@/components/social/suggested-users';
import { PostCard } from '@/components/social/post-card';
import { useFeed, type Author } from '@/components/social/use-feed';
import { useAuth } from '@/hooks/use-auth';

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

export default function DashboardPage() {
  const { isLoading: authLoading, isAuthenticated, accessToken, fetchWithAuth } = useAuth();
  const viewerId = parseJwtUserId(accessToken);

  const [viewer, setViewer] = useState<Author | null>(null);
  const [viewerLoading, setViewerLoading] = useState(true);

  const {
    posts,
    loading: feedLoading,
    hasMore,
    error,
    loadMore,
    prependPost,
    updatePost,
    removePost,
  } = useFeed({ endpoint: '/api/feed/home' });

  const loadViewer = useCallback(async () => {
    if (authLoading || !isAuthenticated || !viewerId) return;
    try {
      const res = await fetchWithAuth(`/api/users/${viewerId}/profile`);
      if (res.ok) {
        const json = await res.json();
        setViewer((json.data ?? json) as Author);
      }
    } catch {
      toast.error('Could not load your profile');
    } finally {
      setViewerLoading(false);
    }
  }, [authLoading, isAuthenticated, viewerId, fetchWithAuth]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- stable useCallback; load runs once per auth change.
    loadViewer();
  }, [loadViewer]);

  if (authLoading || viewerLoading) {
    return (
      <div className="mx-auto grid max-w-6xl gap-4 xl:grid-cols-[18rem_minmax(0,1fr)_18rem]">
        <div className="h-32 animate-pulse rounded-3xl bg-muted" />
        <div className="h-48 animate-pulse rounded-3xl bg-muted" />
        <div className="h-48 animate-pulse rounded-3xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[18rem_minmax(0,42rem)_18rem]">
      <aside className="space-y-4">
        <section className="rounded-3xl border border-border bg-card p-5">
          <h2 className="font-display text-2xl leading-tight tracking-tight text-foreground">
            {viewer?.name ?? 'Your profile'}
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {viewer?.bio ?? 'Add a few words about yourself on your profile page.'}
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-2xl bg-muted p-3">
              <p className="font-display text-2xl font-semibold text-foreground">{viewer?.followerCount ?? 0}</p>
              <p className="text-xs text-muted-foreground">Followers</p>
            </div>
            <div className="rounded-2xl bg-muted p-3">
              <p className="font-display text-2xl font-semibold text-foreground">{viewer?.followingCount ?? 0}</p>
              <p className="text-xs text-muted-foreground">Following</p>
            </div>
          </div>
        </section>
      </aside>

      <div className="min-w-0 space-y-6">
        <div>
          <h1 className="font-display text-2xl leading-tight tracking-tight text-foreground sm:text-3xl">Home</h1>
          <p className="mt-1 text-sm text-muted-foreground">The latest from you and the people you follow.</p>
        </div>

        {viewer && <PostComposer viewer={viewer} onPosted={prependPost} />}

        {error ? (
          <p className="py-8 text-center text-sm text-muted-foreground">{error}</p>
        ) : posts.length === 0 && !feedLoading ? (
          <div className="rounded-3xl border border-dashed border-border/60 p-10 text-center">
            <p className="font-display text-lg text-foreground">Quiet so far.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Follow some members to fill your feed, or post something yourself above.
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
                  {feedLoading ? 'Loading...' : 'Load more'}
                </button>
              </div>
            )}

            {!hasMore && posts.length > 0 && (
              <p className="pt-4 text-center text-xs text-muted-foreground">
                You&rsquo;re all caught up.
              </p>
            )}
          </div>
        )}
      </div>

      <aside className="space-y-4">
        <SuggestedUsers viewerId={viewerId} />
      </aside>
    </div>
  );
}
