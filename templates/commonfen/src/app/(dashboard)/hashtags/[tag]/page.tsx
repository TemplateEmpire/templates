'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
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

export default function HashtagPage() {
  const { tag } = useParams<{ tag: string }>();
  const { accessToken } = useAuth();
  const viewerId = parseJwtUserId(accessToken);

  const {
    posts,
    loading: feedLoading,
    hasMore,
    error,
    loadMore,
    updatePost,
    removePost,
  } = useFeed({
    endpoint: `/api/hashtags/${encodeURIComponent(tag)}`,
    requireAuth: false,
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/explore"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to explore
      </Link>

      <div>
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
          Hashtag
        </span>
        <h1 className="mt-2 font-display text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
          #{tag}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Posts tagged with this topic.
        </p>
      </div>

      {error ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{error}</p>
      ) : posts.length === 0 && !feedLoading ? (
        <div className="rounded-3xl border border-dashed border-border/60 p-10 text-center">
          <p className="font-display text-lg text-foreground">
            Nothing tagged yet.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Be the first to post with{' '}
            <span className="text-accent">#{tag}</span>.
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
        </div>
      )}
    </div>
  );
}
