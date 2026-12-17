/**
 * Simple in-process TTL cache for pre-computed home feeds.
 *
 * Each user's home feed is stored as a FeedPage snapshot for TTL_MS milliseconds.
 * Cache is invalidated on post create/delete and follow/unfollow so staleness
 * is bounded even when the TTL has not elapsed.
 *
 * Single-instance only. For multi-instance (Kubernetes, serverless) deployments,
 * replace this module with a Redis adapter — the interface is identical. See
 * CUSTOMIZATION.md → Feed Caching for the upgrade guide.
 */

export interface FeedPage {
  posts: unknown[];
  nextCursor: string | null;
}

const TTL_MS = 5 * 60 * 1000; // 5 minutes

interface CacheEntry {
  page: FeedPage;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry>();

function key(userId: string, cursor: string | null): string {
  return `${userId}:${cursor ?? 'first'}`;
}

export function getFeedCache(userId: string, cursor: string | null): FeedPage | null {
  const entry = cache.get(key(userId, cursor));
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key(userId, cursor));
    return null;
  }
  return entry.page;
}

export function setFeedCache(userId: string, cursor: string | null, page: FeedPage): void {
  cache.set(key(userId, cursor), { page, expiresAt: Date.now() + TTL_MS });
}

/** Invalidate all cached pages for a user (O(n) — acceptable for TL scope). */
export function invalidateFeedCache(userId: string): void {
  for (const k of cache.keys()) {
    if (k.startsWith(`${userId}:`)) {
      cache.delete(k);
    }
  }
}

/** Evict expired entries. Call periodically if long-running process. */
export function evictExpired(): void {
  const now = Date.now();
  for (const [k, entry] of cache.entries()) {
    if (now > entry.expiresAt) cache.delete(k);
  }
}
