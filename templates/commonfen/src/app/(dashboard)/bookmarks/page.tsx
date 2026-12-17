'use client';

import { useAuth } from '@/hooks/use-auth';
import { PostCard } from '@/components/social/post-card';
import { useFeed } from '@/components/social/use-feed';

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

export default function BookmarksPage() {
  const { accessToken } = useAuth();
  const viewerId = parseJwtUserId(accessToken);

  const { posts, loading, hasMore, error, loadMore, updatePost, removePost } = useFeed({
    endpoint: '/api/me/bookmarks',
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
          Your bookmarks
        </span>
        <h1 className="mt-2 font-display text-3xl leading-tight tracking-tight text-foreground">
          Posts you saved
          <br />
          <span className="italic text-accent">for later.</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Private to you. Nothing here is shared with other members.
        </p>
      </div>

      {error ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{error}</p>
      ) : posts.length === 0 && !loading ? (
        <div className="rounded-3xl border border-dashed border-border/60 p-10 text-center">
          <p className="font-display text-lg text-foreground">
            No bookmarks yet.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Tap the bookmark icon on any post to save it here.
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
                disabled={loading}
                className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                {loading ? 'Loading…' : 'Load more'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
