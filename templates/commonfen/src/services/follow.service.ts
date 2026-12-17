import { and, eq, sql, desc, count } from 'drizzle-orm';
import { db } from '@/lib/db';
import { follows, users } from '@/lib/db/schema';
import { AppError, ForbiddenError, NotFoundError } from '@/lib/errors';
import { notifyIfInAppEnabled, notifyIfEmailEnabled } from '@/services/notification.service';
import { newFollowerEmail } from '@/lib/email';
import { invalidateFeedCache } from '@/lib/feed-cache';
import { isBlocked } from '@/services/block.service';

/**
 * Social / Community social graph — directed follow relation between users.
 *
 * All operations are idempotent where safe:
 *   - follow() is idempotent via ON CONFLICT DO NOTHING (repeat follows are no-ops).
 *   - unfollow() is idempotent (returns { unfollowed: false } if no row existed).
 *
 * Self-follow is rejected (422 VALIDATION_ERROR) — a user cannot follow themselves.
 *
 * Target-user existence is validated at the service layer so anonymous probes
 * cannot distinguish "user exists + already followed" from "user missing" via
 * timing or response-shape differences in the API layer.
 */

export interface FollowUserSummary {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  followedAt: string;
}

export interface FollowCounts {
  followers: number;
  following: number;
}

async function assertUserExists(userId: string): Promise<void> {
  const [row] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!row) throw new NotFoundError('User', userId);
}

/** Returns true if followerId currently follows followeeId. */
export async function isFollowing(followerId: string, followeeId: string): Promise<boolean> {
  if (followerId === followeeId) return false;
  const [row] = await db
    .select({ followerId: follows.followerId })
    .from(follows)
    .where(and(eq(follows.followerId, followerId), eq(follows.followeeId, followeeId)))
    .limit(1);
  return row !== undefined;
}

/** Creates a follow edge. No-op if the edge already exists (idempotent). */
export async function follow(
  followerId: string,
  followeeId: string,
): Promise<{ followed: true }> {
  if (followerId === followeeId) {
    throw new AppError('VALIDATION_ERROR', 'You cannot follow yourself', 422);
  }
  await assertUserExists(followeeId);
  if (await isBlocked(followerId, followeeId)) {
    throw new ForbiddenError('Cannot follow a user you have blocked or who has blocked you');
  }

  const inserted = await db
    .insert(follows)
    .values({
      followerId,
      followeeId,
      createdAt: new Date().toISOString(),
    })
    .onConflictDoNothing({ target: [follows.followerId, follows.followeeId] })
    .returning({ followerId: follows.followerId });

  // Only notify on a fresh follow — skip idempotent re-follows.
  if (inserted.length > 0) {
    const [actor] = await db
      .select({ name: users.name })
      .from(users)
      .where(eq(users.id, followerId))
      .limit(1);
    const actorName = actor?.name ?? 'Someone';
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    await notifyIfInAppEnabled(
      followeeId,
      followerId,
      'social_follow',
      `${actorName} followed you`,
      undefined,
      `/users/${followerId}`,
    );
    await notifyIfEmailEnabled(
      followeeId,
      followerId,
      'social_follow',
      newFollowerEmail(actorName, `${appUrl}/users/${followerId}`),
    );
  }

  // Following someone changes the follower's home feed.
  invalidateFeedCache(followerId);
  return { followed: true };
}

/** Removes a follow edge. Reports whether a row was actually removed. */
export async function unfollow(
  followerId: string,
  followeeId: string,
): Promise<{ unfollowed: boolean }> {
  if (followerId === followeeId) {
    // Degenerate case — never possible since follow() rejects self-follow, but
    // treat as a no-op rather than an error for API idempotency.
    return { unfollowed: false };
  }
  const deleted = await db
    .delete(follows)
    .where(and(eq(follows.followerId, followerId), eq(follows.followeeId, followeeId)))
    .returning({ followerId: follows.followerId });

  if (deleted.length > 0) {
    // Unfollowing changes the follower's home feed.
    invalidateFeedCache(followerId);
  }
  return { unfollowed: deleted.length > 0 };
}

/** Returns follower + following counts for a given user. */
export async function getFollowCounts(userId: string): Promise<FollowCounts> {
  const [followersRow] = await db
    .select({ value: count() })
    .from(follows)
    .where(eq(follows.followeeId, userId));

  const [followingRow] = await db
    .select({ value: count() })
    .from(follows)
    .where(eq(follows.followerId, userId));

  return {
    followers: Number(followersRow?.value ?? 0),
    following: Number(followingRow?.value ?? 0),
  };
}

export interface FollowListPage {
  users: FollowUserSummary[];
  nextCursor: string | null;
}

interface ListOptions {
  limit?: number;
  cursor?: string | null;
}

const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 20;

function clampLimit(limit: number | undefined): number {
  if (!limit || limit <= 0) return DEFAULT_LIMIT;
  return Math.min(limit, MAX_LIMIT);
}

/** Users who follow `userId`. Cursor-paginated (keyset on follows.created_at desc). */
export async function listFollowers(
  userId: string,
  options: ListOptions = {},
): Promise<FollowListPage> {
  await assertUserExists(userId);
  const limit = clampLimit(options.limit);
  const cursor = options.cursor ?? null;

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      bio: users.bio,
      avatarUrl: users.avatarUrl,
      followedAt: follows.createdAt,
    })
    .from(follows)
    .innerJoin(users, eq(users.id, follows.followerId))
    .where(
      cursor
        ? and(eq(follows.followeeId, userId), sql`${follows.createdAt} < ${cursor}`)
        : eq(follows.followeeId, userId),
    )
    .orderBy(desc(follows.createdAt))
    .limit(limit + 1);

  const nextCursor = rows.length > limit ? (rows[limit - 1]?.followedAt ?? null) : null;
  return { users: rows.slice(0, limit), nextCursor };
}

/** Users that `userId` follows. Same pagination shape as listFollowers. */
export async function listFollowing(
  userId: string,
  options: ListOptions = {},
): Promise<FollowListPage> {
  await assertUserExists(userId);
  const limit = clampLimit(options.limit);
  const cursor = options.cursor ?? null;

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      bio: users.bio,
      avatarUrl: users.avatarUrl,
      followedAt: follows.createdAt,
    })
    .from(follows)
    .innerJoin(users, eq(users.id, follows.followeeId))
    .where(
      cursor
        ? and(eq(follows.followerId, userId), sql`${follows.createdAt} < ${cursor}`)
        : eq(follows.followerId, userId),
    )
    .orderBy(desc(follows.createdAt))
    .limit(limit + 1);

  const nextCursor = rows.length > limit ? (rows[limit - 1]?.followedAt ?? null) : null;
  return { users: rows.slice(0, limit), nextCursor };
}
