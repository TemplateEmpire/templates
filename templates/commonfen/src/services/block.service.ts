import { and, desc, eq, isNull, or, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { blockedUsers, follows, users } from '@/lib/db/schema';
import { ForbiddenError } from '@/lib/errors';
import { invalidateFeedCache } from '@/lib/feed-cache';

/**
 * Block a user. Blocking is mutual in effect: the blocker's feeds hide the
 * blocked user's content, and vice versa. Blocking also removes any existing
 * follow relation in both directions (a block implicitly unfollows).
 *
 * Idempotent — blocking an already-blocked user is a no-op.
 * Cannot block yourself.
 */
export async function blockUser(blockerId: string, blockedId: string): Promise<void> {
  if (blockerId === blockedId) {
    throw new ForbiddenError('Cannot block yourself');
  }

  // Upsert — ignore duplicate if already blocked.
  await db
    .insert(blockedUsers)
    .values({
      blockerId,
      blockedId,
      createdAt: new Date().toISOString(),
    })
    .onConflictDoNothing();

  // Remove follow relations in both directions silently.
  await db
    .delete(follows)
    .where(
      or(
        and(eq(follows.followerId, blockerId), eq(follows.followeeId, blockedId)),
        and(eq(follows.followerId, blockedId), eq(follows.followeeId, blockerId)),
      ),
    );

  // Invalidate feed caches for both users — without this, blocked-user content
  // can stay visible in cached feeds for up to the cache TTL (5 min).
  invalidateFeedCache(blockerId);
  invalidateFeedCache(blockedId);
}

/** Remove a block. Idempotent — no error if the block does not exist. */
export async function unblockUser(blockerId: string, blockedId: string): Promise<void> {
  await db
    .delete(blockedUsers)
    .where(and(eq(blockedUsers.blockerId, blockerId), eq(blockedUsers.blockedId, blockedId)));

  // Invalidate so the previously-hidden author shows up again on the next read.
  invalidateFeedCache(blockerId);
  invalidateFeedCache(blockedId);
}

/**
 * Returns true if blockerId has blocked blockedId OR blockedId has blocked blockerId.
 * Used by services to short-circuit interactions between blocked users.
 */
export async function isBlocked(userId1: string, userId2: string): Promise<boolean> {
  const [row] = await db
    .select({ blockerId: blockedUsers.blockerId })
    .from(blockedUsers)
    .where(
      or(
        and(eq(blockedUsers.blockerId, userId1), eq(blockedUsers.blockedId, userId2)),
        and(eq(blockedUsers.blockerId, userId2), eq(blockedUsers.blockedId, userId1)),
      ),
    )
    .limit(1);
  return row !== undefined;
}

export interface BlockedUserEntry {
  id: string;
  name: string;
  avatarUrl: string | null;
  blockedAt: string;
}

export interface BlockPage {
  blocked: BlockedUserEntry[];
  nextCursor: string | null;
}

/** List users that `blockerId` has blocked, newest first. */
export async function listBlocks(
  blockerId: string,
  options: { limit?: number; cursor?: string | null } = {},
): Promise<BlockPage> {
  const MAX_LIMIT = 50;
  const DEFAULT_LIMIT = 20;
  const limit = Math.min(Math.max(options.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
  const cursor = options.cursor ?? null;

  const conditions = [eq(blockedUsers.blockerId, blockerId), isNull(users.deletedAt)];
  if (cursor) conditions.push(sql`${blockedUsers.createdAt} < ${cursor}`);

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      avatarUrl: users.avatarUrl,
      blockedAt: blockedUsers.createdAt,
    })
    .from(blockedUsers)
    .innerJoin(users, eq(users.id, blockedUsers.blockedId))
    .where(and(...conditions))
    .orderBy(desc(blockedUsers.createdAt))
    .limit(limit + 1);

  const nextCursor = rows.length > limit ? (rows[limit - 1]?.blockedAt ?? null) : null;
  return {
    blocked: rows.slice(0, limit).map((r) => ({
      id: r.id,
      name: r.name,
      avatarUrl: r.avatarUrl,
      blockedAt: r.blockedAt,
    })),
    nextCursor,
  };
}
