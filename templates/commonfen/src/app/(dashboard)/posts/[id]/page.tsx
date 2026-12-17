'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { PostCard } from '@/components/social/post-card';
import { CommentThread } from '@/components/social/comment-thread';
import type { PostWithAuthor, Author } from '@/components/social/use-feed';
import type { PostSummary } from '@/services/post.service';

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

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isLoading: authLoading, isAuthenticated, accessToken, fetchWithAuth } = useAuth();
  const viewerId = parseJwtUserId(accessToken);

  const [post, setPost] = useState<PostWithAuthor | null>(null);
  const [viewer, setViewer] = useState<Author | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (authLoading || !isAuthenticated || !viewerId) return;

    try {
      const [postRes, viewerRes] = await Promise.all([
        fetchWithAuth(`/api/posts/${id}`),
        fetchWithAuth(`/api/users/${viewerId}/profile`),
      ]);

      if (postRes.status === 404) {
        setError('This post no longer exists.');
        return;
      }
      if (!postRes.ok || !viewerRes.ok) {
        setError('Failed to load post.');
        return;
      }

      const postJson = await postRes.json();
      const viewerJson = await viewerRes.json();
      const postData = (postJson.data ?? postJson) as PostSummary;
      const viewerData = (viewerJson.data ?? viewerJson) as Author;
      setViewer(viewerData);

      // Author: resolve from profile endpoint.
      const authorRes = await fetchWithAuth(`/api/users/${postData.authorId}/profile`);
      if (!authorRes.ok) {
        setError('Failed to load post author.');
        return;
      }
      const authorJson = await authorRes.json();
      const authorData = (authorJson.data ?? authorJson) as Author;

      setPost({ ...postData, author: authorData });
    } catch {
      setError('Failed to load post.');
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, viewerId, id, fetchWithAuth]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- stable useCallback, runs once per auth change.
    load();
  }, [load]);

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="h-6 w-24 animate-pulse rounded-full bg-muted" />
        <div className="h-48 animate-pulse rounded-3xl bg-muted" />
        <div className="h-32 animate-pulse rounded-3xl bg-muted" />
      </div>
    );
  }

  if (error || !post || !viewer) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 py-12 text-center">
        <p className="font-display text-2xl text-foreground">
          {error ?? 'Post not found.'}
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
        >
          <ArrowLeft className="size-4" />
          Back to feed
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back
      </button>

      <PostCard
        post={post}
        viewerId={viewerId}
        onPatch={(_, patch) => setPost((prev) => (prev ? { ...prev, ...patch } : prev))}
        onDelete={() => router.push('/dashboard')}
      />

      <div className="rounded-3xl border border-border/60 bg-card p-5 sm:p-6">
        <h2 className="mb-5 text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Thread
        </h2>
        <CommentThread postId={post.id} viewer={viewer} viewerId={viewerId!} />
      </div>
    </div>
  );
}
