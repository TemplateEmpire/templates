'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import type { PostSummary } from '@/services/post.service';

// Shared hook for the home feed, explore feed, user posts, hashtag pages —
// anything that returns { posts: PostSummary[], nextCursor: string | null }.
// Enriches posts with author info via parallel /api/users/[id]/profile fetches
// and caches the author map for the lifetime of the component.
//
// The service-layer shape stays untouched; enrichment happens at the UI layer
// so the existing 406 tests remain valid. Trade-off: N+1 unique authors per
// page (5-8 in practice for demo data). Acceptable for MVP; if real-world
// usage shows latency, batch-fetch author IDs via a new /api/users/batch.

export interface Author {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  followerCount: number;
  followingCount: number;
  isFollowedByViewer: boolean;
}

export interface PostWithAuthor extends PostSummary {
  author: Author;
}

interface UseFeedOptions {
  endpoint: string;
  /** Require auth to load this feed (home) vs. optional (explore). */
  requireAuth?: boolean;
}

export function useFeed({ endpoint, requireAuth = true }: UseFeedOptions) {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth } = useAuth();
  const [posts, setPosts] = useState<PostWithAuthor[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const authorsMap = useRef<Map<string, Author>>(new Map());

  const fetchAuthors = useCallback(
    async (ids: string[]): Promise<Map<string, Author>> => {
      const missing = ids.filter((id) => !authorsMap.current.has(id));
      if (missing.length === 0) return authorsMap.current;

      const results = await Promise.all(
        missing.map(async (id) => {
          try {
            const res = isAuthenticated
              ? await fetchWithAuth(`/api/users/${id}/profile`)
              : await fetch(`/api/users/${id}/profile`);
            if (!res.ok) return null;
            const json = await res.json();
            return (json.data ?? json) as Author;
          } catch {
            return null;
          }
        }),
      );

      results.forEach((author, i) => {
        if (author) authorsMap.current.set(missing[i]!, author);
      });
      return authorsMap.current;
    },
    [isAuthenticated, fetchWithAuth],
  );

  const load = useCallback(
    async (nextCursor: string | null) => {
      try {
        const url = new URL(endpoint, window.location.origin);
        if (nextCursor) url.searchParams.set('cursor', nextCursor);

        const res =
          requireAuth || isAuthenticated
            ? await fetchWithAuth(url.pathname + url.search)
            : await fetch(url.pathname + url.search);

        if (!res.ok) {
          setError('Failed to load feed');
          return;
        }

        const json = await res.json();
        const data = json.data ?? json;
        const newPosts: PostSummary[] = data.posts ?? [];
        const newCursor: string | null = data.nextCursor ?? null;

        if (newPosts.length === 0) {
          setHasMore(false);
          if (nextCursor === null) setPosts([]);
          return;
        }

        const uniqueAuthorIds = [...new Set(newPosts.map((p) => p.authorId))];
        const map = await fetchAuthors(uniqueAuthorIds);

        const enriched: PostWithAuthor[] = newPosts
          .map((p) => {
            const author = map.get(p.authorId);
            return author ? { ...p, author } : null;
          })
          .filter((p): p is PostWithAuthor => p !== null);

        setPosts((prev) => (nextCursor === null ? enriched : [...prev, ...enriched]));
        setCursor(newCursor);
        setHasMore(newCursor !== null);
      } catch {
        setError('Failed to load feed');
      } finally {
        setLoading(false);
      }
    },
    [endpoint, isAuthenticated, fetchWithAuth, fetchAuthors, requireAuth],
  );

  useEffect(() => {
    if (requireAuth && (authLoading || !isAuthenticated)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Feed bootstrap: load is a stable useCallback, effect fires once per dependency change.
    load(null);
  }, [authLoading, isAuthenticated, load, requireAuth]);

  const loadMore = useCallback(() => {
    if (!cursor || loading) return;
    setLoading(true);
    load(cursor);
  }, [cursor, loading, load]);

  const prependPost = useCallback((post: PostWithAuthor) => {
    setPosts((prev) => [post, ...prev]);
  }, []);

  const updatePost = useCallback((id: string, patch: Partial<PostWithAuthor>) => {
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  const removePost = useCallback((id: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return {
    posts,
    loading,
    hasMore,
    error,
    loadMore,
    prependPost,
    updatePost,
    removePost,
  };
}
