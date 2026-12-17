import { and, asc, desc, eq, ilike, inArray, isNull, ne, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { db } from '@/lib/db';
import { blockedUsers, follows, users } from '@/lib/db/schema';

/**
 * Social / Community user search. Requires auth at the route layer.
 *
 * Matching: case-insensitive substring on users.name via ILIKE. Deleted users
 * (deletedAt IS NOT NULL) are excluded. The searcher is also excluded from
 * their own results (no use case for self-search in a social feed).
 *
 * Privacy: search returns PUBLIC profiles freely, but a user with
 * profileVisibility='private' is only returned when the searcher follows them.
 * This mirrors the getPublicProfile carve-out — a private user who the
 * searcher cannot view should not be discoverable through search either.
 * (Private users the searcher DOES follow remain discoverable so they can
 * be re-found after a handle change.)
 *
 * Keyset pagination uses (name asc, id asc) as the stable sort order so tied
 * names don't cause rows to disappear between pages.
 */

export interface UserSearchResult {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  isFollowedByViewer: boolean;
}

export interface SearchPage {
  users: UserSearchResult[];
  nextCursor: string | null;
}

interface SearchOptions {
  limit?: number;
  cursor?: string | null;
}

const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 20;

function clampLimit(limit: number | undefined): number {
  if (!limit || limit <= 0) return DEFAULT_LIMIT;
  return Math.min(limit, MAX_LIMIT);
}

/** Parse keyset cursor of form "<name>|<id>". Returns null if malformed. */
function parseSearchCursor(raw: string | null | undefined): { name: string; id: string } | null {
  if (!raw) return null;
  const sep = raw.indexOf('|');
  if (sep <= 0 || sep === raw.length - 1) return null;
  return { name: raw.slice(0, sep), id: raw.slice(sep + 1) };
}

export async function searchUsers(
  viewerId: string,
  query: string,
  options: SearchOptions = {},
): Promise<SearchPage> {
  const trimmed = query.trim();
  if (trimmed.length === 0) return { users: [], nextCursor: null };

  const limit = clampLimit(options.limit);
  const cursor = parseSearchCursor(options.cursor);

  // Escape ILIKE wildcards so '%' and '_' in the query are literal.
  const escaped = trimmed.replace(/[\\%_]/g, (ch) => `\\${ch}`);
  const pattern = `%${escaped}%`;

  const visibilityClause = sql`(
    ${users.profileVisibility} = 'public'
    OR ${users.id} IN (
      SELECT ${follows.followeeId} FROM ${follows}
      WHERE ${follows.followerId} = ${viewerId}
    )
  )`;

  const blockClause = sql`${users.id} NOT IN (
    SELECT ${blockedUsers.blockedId} FROM ${blockedUsers} WHERE ${blockedUsers.blockerId} = ${viewerId}
    UNION
    SELECT ${blockedUsers.blockerId} FROM ${blockedUsers} WHERE ${blockedUsers.blockedId} = ${viewerId}
  )`;

  const conditions = [
    isNull(users.deletedAt),
    ne(users.id, viewerId),
    ilike(users.name, pattern),
    visibilityClause,
    blockClause,
  ];
  if (cursor) {
    conditions.push(
      sql`(${users.name} > ${cursor.name} OR (${users.name} = ${cursor.name} AND ${users.id} > ${cursor.id}))`,
    );
  }

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      bio: users.bio,
      avatarUrl: users.avatarUrl,
    })
    .from(users)
    .where(and(...conditions))
    .orderBy(asc(users.name), asc(users.id))
    .limit(limit + 1);

  const pageRows = rows.slice(0, limit);

  // Batched "does viewer follow each returned user" lookup.
  const followedIds = new Set<string>();
  if (pageRows.length > 0) {
    const followRows = await db
      .select({ followeeId: follows.followeeId })
      .from(follows)
      .where(
        and(
          eq(follows.followerId, viewerId),
          inArray(follows.followeeId, pageRows.map((r) => r.id)),
        ),
      );
    for (const r of followRows) followedIds.add(r.followeeId);
  }

  const lastRow = rows.length > limit ? pageRows[pageRows.length - 1] : null;
  const nextCursor = lastRow ? `${lastRow.name}|${lastRow.id}` : null;

  return {
    users: pageRows.map((r) => ({
      id: r.id,
      name: r.name,
      bio: r.bio,
      avatarUrl: r.avatarUrl,
      isFollowedByViewer: followedIds.has(r.id),
    })),
    nextCursor,
  };
}

export interface SuggestedUser {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  mutualFollowerCount: number;
}

/**
 * "People you might know" — friends-of-friends suggestions.
 *
 * Candidates: users followed by people the viewer already follows, excluding:
 *   - the viewer themselves
 *   - users the viewer already follows
 *   - soft-deleted users
 *   - private profiles (a private profile must be followed to be visible; since
 *     we've already excluded followed users, private profiles are silently
 *     filtered out — they can never appear as suggestions)
 *
 * Ranking: mutualFollowerCount desc, then name/id asc for determinism. The
 * count is the number of the viewer's follows that in turn follow the candidate.
 * No pagination — suggestion lists are intentionally short (UI card carousel).
 */
export async function listSuggestedUsers(
  viewerId: string,
  limit = 10,
): Promise<SuggestedUser[]> {
  const clamped = Math.min(Math.max(limit, 1), 50);

  // Two aliases on follows: f1 = viewer's direct follows (bridge),
  // f2 = each bridge's follows (the candidates).
  const f1 = alias(follows, 'f1_bridge');
  const f2 = alias(follows, 'f2_candidate');

  const viewerFollowsSubquery = db
    .select({ id: follows.followeeId })
    .from(follows)
    .where(eq(follows.followerId, viewerId));

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      bio: users.bio,
      avatarUrl: users.avatarUrl,
      mutualFollowerCount: sql<number>`count(distinct ${f2.followerId})::int`,
    })
    .from(f1)
    .innerJoin(f2, eq(f2.followerId, f1.followeeId))
    .innerJoin(users, eq(users.id, f2.followeeId))
    .where(
      and(
        eq(f1.followerId, viewerId),
        ne(users.id, viewerId),
        isNull(users.deletedAt),
        eq(users.profileVisibility, 'public'),
        sql`${users.id} NOT IN ${viewerFollowsSubquery}`,
      ),
    )
    .groupBy(users.id, users.name, users.bio, users.avatarUrl)
    .orderBy(
      desc(sql`count(distinct ${f2.followerId})`),
      asc(users.name),
      asc(users.id),
    )
    .limit(clamped);

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    bio: r.bio,
    avatarUrl: r.avatarUrl,
    mutualFollowerCount: Number(r.mutualFollowerCount),
  }));
}
