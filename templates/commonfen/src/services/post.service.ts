import { v4 as uuidv4 } from 'uuid';
import { and, desc, eq, inArray, isNull, or, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { posts, postLikes, postBookmarks, postReposts, blockedUsers, follows, users } from '@/lib/db/schema';
import { ForbiddenError, NotFoundError } from '@/lib/errors';
import { getHashtagsForPosts, syncPostHashtags } from '@/services/hashtag.service';
import { getFeedCache, setFeedCache, invalidateFeedCache } from '@/lib/feed-cache';
import { hydratePostLinkPreview } from '@/services/link-preview.service';
import { getUploadById } from '@/services/uploads.service';
import type { CreatePostInput, UpdatePostInput, PostVisibility } from '@/validators/post.schema';

/**
 * Social / Community content service — text posts.
 *
 * Visibility composes in two layers:
 *   1. Author profile visibility (users.profileVisibility): determines who can
 *      see the author at all. Private + non-follower viewers see zero posts.
 *   2. Post visibility (posts.visibility): per-post 'public' or 'followers'.
 *      A 'followers' post is hidden from non-followers even when the author's
 *      profile is public.
 *
 * Owner always sees all their own posts regardless of either setting.
 *
 * All lists are filtered by `deleted_at IS NULL` — soft delete keeps the row
 * for audit purposes but hides it from all viewers (including the owner).
 */

const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 20;
const POST_MEDIA_URL_RE = /^\/api\/posts\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/download$/i;

export interface LinkPreview {
  url: string;
  title: string | null;
  description: string | null;
  imageUrl: string | null;
}

export interface PostSummary {
  id: string;
  authorId: string;
  content: string;
  visibility: PostVisibility;
  imageUrl: string | null;
  linkPreview: LinkPreview | null;
  createdAt: string;
  updatedAt: string;
  likeCount: number;
  isLikedByViewer: boolean;
  isBookmarkedByViewer: boolean;
  repostCount: number;
  isRepostedByViewer: boolean;
  hashtags: string[];
}

export interface PostPage {
  posts: PostSummary[];
  nextCursor: string | null;
}

function clampLimit(limit: number | undefined): number {
  if (!limit || limit <= 0) return DEFAULT_LIMIT;
  return Math.min(limit, MAX_LIMIT);
}

export interface BasePostRow {
  id: string;
  authorId: string;
  content: string;
  visibility: string;
  imageUrl?: string | null;
  linkPreview?: LinkPreview | null;
  createdAt: string;
  updatedAt: string;
}

function toSummary(
  row: BasePostRow,
  likeCount: number,
  isLikedByViewer: boolean,
  isBookmarkedByViewer: boolean,
  repostCount: number,
  isRepostedByViewer: boolean,
  hashtags: string[],
): PostSummary {
  return {
    id: row.id,
    authorId: row.authorId,
    content: row.content,
    visibility: row.visibility === 'followers' ? 'followers' : 'public',
    imageUrl: row.imageUrl ?? null,
    linkPreview: row.linkPreview ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    likeCount,
    isLikedByViewer,
    isBookmarkedByViewer,
    repostCount,
    isRepostedByViewer,
    hashtags,
  };
}

/** Batched viewer-bookmark lookup for a set of post ids. Anon viewers get empty. */
async function resolveBookmarks(
  postIds: string[],
  viewerId: string | null,
): Promise<Set<string>> {
  if (viewerId === null || postIds.length === 0) return new Set<string>();
  const rows = await db
    .select({ postId: postBookmarks.postId })
    .from(postBookmarks)
    .where(and(eq(postBookmarks.userId, viewerId), inArray(postBookmarks.postId, postIds)));
  return new Set(rows.map((r) => r.postId));
}

/** Batched repost-count + viewer-reposted lookup for a set of post ids. */
async function resolveReposts(
  postIds: string[],
  viewerId: string | null,
): Promise<Map<string, { count: number; repostedByViewer: boolean }>> {
  const result = new Map<string, { count: number; repostedByViewer: boolean }>();
  if (postIds.length === 0) return result;
  for (const id of postIds) result.set(id, { count: 0, repostedByViewer: false });

  const countRows = await db
    .select({
      originalPostId: postReposts.originalPostId,
      count: sql<number>`count(*)::int`,
    })
    .from(postReposts)
    .where(inArray(postReposts.originalPostId, postIds))
    .groupBy(postReposts.originalPostId);
  for (const row of countRows) {
    const entry = result.get(row.originalPostId);
    if (entry) entry.count = Number(row.count);
  }

  if (viewerId !== null) {
    const viewerRows = await db
      .select({ originalPostId: postReposts.originalPostId })
      .from(postReposts)
      .where(and(eq(postReposts.reposterId, viewerId), inArray(postReposts.originalPostId, postIds)));
    for (const { originalPostId } of viewerRows) {
      const entry = result.get(originalPostId);
      if (entry) entry.repostedByViewer = true;
    }
  }
  return result;
}

/** Enrich a batch of post rows with like counts + viewer-like + bookmark + repost + hashtags. */
export async function enrichPostRows(
  rows: BasePostRow[],
  viewerId: string | null,
): Promise<PostSummary[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const [likes, bookmarks, reposts, tagsByPost] = await Promise.all([
    resolveLikes(ids, viewerId),
    resolveBookmarks(ids, viewerId),
    resolveReposts(ids, viewerId),
    getHashtagsForPosts(ids),
  ]);
  return rows.map((r) => {
    const likeEntry = likes.get(r.id);
    const repostEntry = reposts.get(r.id);
    return toSummary(
      r,
      likeEntry?.count ?? 0,
      likeEntry?.likedByViewer ?? false,
      bookmarks.has(r.id),
      repostEntry?.count ?? 0,
      repostEntry?.repostedByViewer ?? false,
      tagsByPost.get(r.id) ?? [],
    );
  });
}

/** Batched like-count + viewer-liked lookup for a set of post ids. */
async function resolveLikes(
  postIds: string[],
  viewerId: string | null,
): Promise<Map<string, { count: number; likedByViewer: boolean }>> {
  const result = new Map<string, { count: number; likedByViewer: boolean }>();
  if (postIds.length === 0) return result;

  const countRows = await db
    .select({
      postId: postLikes.postId,
      count: sql<number>`count(*)::int`,
    })
    .from(postLikes)
    .where(inArray(postLikes.postId, postIds))
    .groupBy(postLikes.postId);
  for (const row of countRows) {
    result.set(row.postId, { count: Number(row.count), likedByViewer: false });
  }
  for (const id of postIds) {
    if (!result.has(id)) result.set(id, { count: 0, likedByViewer: false });
  }

  if (viewerId !== null) {
    const viewerRows = await db
      .select({ postId: postLikes.postId })
      .from(postLikes)
      .where(and(eq(postLikes.userId, viewerId), inArray(postLikes.postId, postIds)));
    for (const { postId } of viewerRows) {
      const entry = result.get(postId);
      if (entry) entry.likedByViewer = true;
    }
  }
  return result;
}

/**
 * Resolves whether `viewerId` is allowed to see *any* posts by `authorId` based
 * on the author's profile visibility.
 *
 * Returns:
 *   - 'owner'       — viewer is the author, sees everything.
 *   - 'follower'    — viewer follows the author (or author is public), sees
 *                     both public and followers-only posts.
 *   - 'public'      — viewer sees only public posts (author public, viewer
 *                     does not follow).
 *   - 'none'        — viewer may not see any posts (author private + viewer
 *                     is not owner or follower). Callers should 404.
 */
async function resolveAccess(
  authorId: string,
  viewerId: string | null,
): Promise<'owner' | 'follower' | 'public' | 'none'> {
  if (viewerId !== null && viewerId === authorId) return 'owner';

  const [author] = await db
    .select({
      id: users.id,
      profileVisibility: users.profileVisibility,
    })
    .from(users)
    .where(eq(users.id, authorId))
    .limit(1);

  if (!author) return 'none';

  // Block wall: either direction (viewer→author or author→viewer) renders 'none'.
  if (viewerId !== null) {
    const [blockRow] = await db
      .select({ blockerId: blockedUsers.blockerId })
      .from(blockedUsers)
      .where(
        or(
          and(eq(blockedUsers.blockerId, viewerId), eq(blockedUsers.blockedId, authorId)),
          and(eq(blockedUsers.blockerId, authorId), eq(blockedUsers.blockedId, viewerId)),
        ),
      )
      .limit(1);
    if (blockRow) return 'none';
  }

  let isFollower = false;
  if (viewerId !== null) {
    const [row] = await db
      .select({ followerId: follows.followerId })
      .from(follows)
      .where(and(eq(follows.followerId, viewerId), eq(follows.followeeId, authorId)))
      .limit(1);
    isFollower = row !== undefined;
  }

  if (author.profileVisibility === 'private') {
    return isFollower ? 'follower' : 'none';
  }
  return isFollower ? 'follower' : 'public';
}

async function assertPostMediaOwnedByAuthor(
  authorId: string,
  imageUrl: string | null | undefined,
): Promise<void> {
  if (!imageUrl) return;
  const match = POST_MEDIA_URL_RE.exec(imageUrl);
  if (!match) return;

  const uploadId = match[1];
  if (!uploadId) return;
  const record = await getUploadById(uploadId, authorId);
  if (!record) throw new NotFoundError('Upload', uploadId);
}

export async function createPost(authorId: string, input: CreatePostInput): Promise<PostSummary> {
  await assertPostMediaOwnedByAuthor(authorId, input.imageUrl);

  const now = new Date().toISOString();
  const id = uuidv4();

  const [inserted] = await db
    .insert(posts)
    .values({
      id,
      authorId,
      content: input.content,
      visibility: input.visibility ?? 'public',
      imageUrl: input.imageUrl ?? null,
      createdAt: now,
      updatedAt: now,
    })
    .returning({
      id: posts.id,
      authorId: posts.authorId,
      content: posts.content,
      visibility: posts.visibility,
      imageUrl: posts.imageUrl,
      linkPreview: posts.linkPreview,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
    });

  if (!inserted) {
    throw new Error('Post insert returned no row');
  }
  await syncPostHashtags(inserted.id, inserted.content);
  // Invalidate feed caches for the author and all followers.
  const followerRows = await db
    .select({ followerId: follows.followerId })
    .from(follows)
    .where(eq(follows.followeeId, authorId));
  for (const { followerId } of followerRows) {
    invalidateFeedCache(followerId);
  }
  invalidateFeedCache(authorId);

  // Fire-and-forget link preview hydration (does not block the response).
  void hydratePostLinkPreview(inserted.id, inserted.content);

  const tagsByPost = await getHashtagsForPosts([inserted.id]);
  return toSummary(inserted, 0, false, false, 0, false, tagsByPost.get(inserted.id) ?? []);
}

async function loadOwnedPost(authorId: string, postId: string) {
  const [row] = await db
    .select({
      id: posts.id,
      authorId: posts.authorId,
      deletedAt: posts.deletedAt,
    })
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);
  if (!row || row.deletedAt !== null) throw new NotFoundError('Post', postId);
  if (row.authorId !== authorId) {
    throw new ForbiddenError('You do not have permission to modify this post');
  }
  return row;
}

export async function updatePost(
  authorId: string,
  postId: string,
  input: UpdatePostInput,
): Promise<PostSummary> {
  await loadOwnedPost(authorId, postId);

  const updates: Record<string, unknown> = { updatedAt: new Date().toISOString() };
  if (input.content !== undefined) updates.content = input.content;
  if (input.visibility !== undefined) updates.visibility = input.visibility;

  const [row] = await db
    .update(posts)
    .set(updates)
    .where(eq(posts.id, postId))
    .returning({
      id: posts.id,
      authorId: posts.authorId,
      content: posts.content,
      visibility: posts.visibility,
      imageUrl: posts.imageUrl,
      linkPreview: posts.linkPreview,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
    });
  if (!row) throw new NotFoundError('Post', postId);
  // Re-sync hashtags if content changed. No-op if input.content is undefined.
  if (input.content !== undefined) {
    await syncPostHashtags(row.id, row.content);
  }
  const [likes, bookmarks, reposts, tagsByPost] = await Promise.all([
    resolveLikes([row.id], authorId),
    resolveBookmarks([row.id], authorId),
    resolveReposts([row.id], authorId),
    getHashtagsForPosts([row.id]),
  ]);
  const likeEntry = likes.get(row.id);
  const repostEntry = reposts.get(row.id);
  return toSummary(
    row,
    likeEntry?.count ?? 0,
    likeEntry?.likedByViewer ?? false,
    bookmarks.has(row.id),
    repostEntry?.count ?? 0,
    repostEntry?.repostedByViewer ?? false,
    tagsByPost.get(row.id) ?? [],
  );
}

/** Soft-delete. Row is kept but stops appearing in any list. */
export async function deletePost(authorId: string, postId: string): Promise<void> {
  await loadOwnedPost(authorId, postId);
  await db
    .update(posts)
    .set({ deletedAt: new Date().toISOString() })
    .where(eq(posts.id, postId));
  // Invalidate feed caches so the deleted post disappears immediately.
  const followerRows = await db
    .select({ followerId: follows.followerId })
    .from(follows)
    .where(eq(follows.followeeId, authorId));
  for (const { followerId } of followerRows) {
    invalidateFeedCache(followerId);
  }
  invalidateFeedCache(authorId);
}

/**
 * Authorization-only post visibility check. Throws NotFoundError when the
 * viewer cannot see the post. Use this in write paths (like, comment, moderate)
 * where you don't need the enriched PostSummary. Runs at most 3 queries
 * regardless of post count; `getPost` adds a 4th for likes.
 */
export async function assertPostVisible(
  postId: string,
  viewerId: string | null,
): Promise<void> {
  const [row] = await db
    .select({
      authorId: posts.authorId,
      visibility: posts.visibility,
      deletedAt: posts.deletedAt,
    })
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);

  if (!row || row.deletedAt !== null) throw new NotFoundError('Post', postId);

  const access = await resolveAccess(row.authorId, viewerId);
  if (access === 'none') throw new NotFoundError('Post', postId);
  if (access === 'public' && row.visibility === 'followers') {
    throw new NotFoundError('Post', postId);
  }
}

export async function getPost(postId: string, viewerId: string | null): Promise<PostSummary> {
  const [row] = await db
    .select({
      id: posts.id,
      authorId: posts.authorId,
      content: posts.content,
      visibility: posts.visibility,
      imageUrl: posts.imageUrl,
      linkPreview: posts.linkPreview,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
      deletedAt: posts.deletedAt,
    })
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);

  if (!row || row.deletedAt !== null) throw new NotFoundError('Post', postId);

  const access = await resolveAccess(row.authorId, viewerId);
  if (access === 'none') throw new NotFoundError('Post', postId);
  if (access === 'public' && row.visibility === 'followers') {
    throw new NotFoundError('Post', postId);
  }

  const [likesMap, bookmarks, repostsMap, tagsByPost] = await Promise.all([
    resolveLikes([row.id], viewerId),
    resolveBookmarks([row.id], viewerId),
    resolveReposts([row.id], viewerId),
    getHashtagsForPosts([row.id]),
  ]);
  const likeEntry = likesMap.get(row.id);
  const repostEntry = repostsMap.get(row.id);
  return toSummary(
    row,
    likeEntry?.count ?? 0,
    likeEntry?.likedByViewer ?? false,
    bookmarks.has(row.id),
    repostEntry?.count ?? 0,
    repostEntry?.repostedByViewer ?? false,
    tagsByPost.get(row.id) ?? [],
  );
}

interface ListOptions {
  limit?: number;
  cursor?: string | null;
}

// ─── Composite cursors ───────────────────────────────────
// Cursors encode `<createdAt>|<id>` so page boundaries are stable when many
// rows share a timestamp. The `|` character never appears in ISO-8601
// timestamps or UUIDs, so split() is unambiguous. Cursors are opaque to
// callers — they only ever round-trip through this module.
//
// Backwards compatibility: a cursor with no `|` separator is a pre-1.2.11
// bare timestamp. For those, `id` decodes to `null` and the caller MUST
// drop the secondary tie-breaker clause and fall back to timestamp-only
// semantics. (Using `id=''` as a sentinel works for DESC where `id < ''`
// is always false, but breaks ASC where `id > ''` matches every row at
// the boundary timestamp and re-emits previously-returned rows.)

export function encodeCursor(createdAt: string, id: string): string {
  return `${createdAt}|${id}`;
}

export function decodeCursor(cursor: string | null): { createdAt: string; id: string | null } | null {
  if (!cursor) return null;
  const sep = cursor.indexOf('|');
  if (sep === -1) return { createdAt: cursor, id: null };
  return { createdAt: cursor.slice(0, sep), id: cursor.slice(sep + 1) };
}

/**
 * Posts by a single author. Applies both profile and post visibility rules.
 * Returns empty page (not an error) when the viewer is simply not a follower
 * of a public author — same result as "author has no public posts".
 * Throws NotFoundError when the author is private and the viewer is not
 * owner/follower, to preserve the existence-enumeration guard.
 */
export async function listUserPosts(
  authorId: string,
  viewerId: string | null,
  options: ListOptions = {},
): Promise<PostPage> {
  const access = await resolveAccess(authorId, viewerId);
  if (access === 'none') throw new NotFoundError('User', authorId);

  const limit = clampLimit(options.limit);
  const cursor = options.cursor ?? null;
  const onlyPublic = access === 'public';

  const baseConditions = [eq(posts.authorId, authorId), isNull(posts.deletedAt)];
  if (onlyPublic) baseConditions.push(eq(posts.visibility, 'public'));
  // Composite cursor predicate: rows strictly older OR same-timestamp + smaller id.
  // Legacy bare-timestamp cursors (id=null) drop the secondary clause and use
  // timestamp-only semantics — see decodeCursor for the rationale.
  const c = decodeCursor(cursor);
  if (c) {
    baseConditions.push(
      c.id !== null
        ? sql`(${posts.createdAt} < ${c.createdAt} OR (${posts.createdAt} = ${c.createdAt} AND ${posts.id} < ${c.id}))`
        : sql`${posts.createdAt} < ${c.createdAt}`,
    );
  }

  const rows = await db
    .select({
      id: posts.id,
      authorId: posts.authorId,
      content: posts.content,
      visibility: posts.visibility,
      imageUrl: posts.imageUrl,
      linkPreview: posts.linkPreview,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
    })
    .from(posts)
    .where(and(...baseConditions))
    .orderBy(desc(posts.createdAt), desc(posts.id))
    .limit(limit + 1);

  const last = rows.length > limit ? rows[limit - 1] : null;
  const nextCursor = last ? encodeCursor(last.createdAt, last.id) : null;
  return {
    posts: await enrichPostRows(rows.slice(0, limit), viewerId),
    nextCursor,
  };
}

/**
 * Home feed — posts by the viewer and the users they follow.
 *
 * Because the viewer is (by definition) a follower or the author, followers-only
 * posts are visible across the whole page without per-post checks. This is a
 * single indexed scan on posts + a subquery against follows, plus one batched
 * likes lookup — O(1) queries per page.
 */
export async function listHomeFeed(
  viewerId: string,
  options: ListOptions = {},
): Promise<PostPage> {
  const limit = clampLimit(options.limit);
  const cursor = options.cursor ?? null;

  const cached = getFeedCache(viewerId, cursor);
  if (cached) return cached as PostPage;

  const followedSubquery = db
    .select({ id: follows.followeeId })
    .from(follows)
    .where(eq(follows.followerId, viewerId));

  const conditions = [
    isNull(posts.deletedAt),
    sql`(${posts.authorId} = ${viewerId} OR ${posts.authorId} IN (${followedSubquery}))`,
    // Exclude posts from users the viewer has blocked or who have blocked the viewer.
    sql`${posts.authorId} NOT IN (
      SELECT ${blockedUsers.blockedId} FROM ${blockedUsers} WHERE ${blockedUsers.blockerId} = ${viewerId}
      UNION
      SELECT ${blockedUsers.blockerId} FROM ${blockedUsers} WHERE ${blockedUsers.blockedId} = ${viewerId}
    )`,
  ];
  const c = decodeCursor(cursor);
  if (c) {
    conditions.push(
      c.id !== null
        ? sql`(${posts.createdAt} < ${c.createdAt} OR (${posts.createdAt} = ${c.createdAt} AND ${posts.id} < ${c.id}))`
        : sql`${posts.createdAt} < ${c.createdAt}`,
    );
  }

  const rows = await db
    .select({
      id: posts.id,
      authorId: posts.authorId,
      content: posts.content,
      visibility: posts.visibility,
      imageUrl: posts.imageUrl,
      linkPreview: posts.linkPreview,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
    })
    .from(posts)
    .where(and(...conditions))
    .orderBy(desc(posts.createdAt), desc(posts.id))
    .limit(limit + 1);

  const last = rows.length > limit ? rows[limit - 1] : null;
  const nextCursor = last ? encodeCursor(last.createdAt, last.id) : null;
  const page: PostPage = {
    posts: await enrichPostRows(rows.slice(0, limit), viewerId),
    nextCursor,
  };
  setFeedCache(viewerId, cursor, page);
  return page;
}

/**
 * Lists posts the viewer has bookmarked, newest-bookmarked first. Posts whose
 * visibility has since changed so that the viewer can no longer see them are
 * filtered out (the bookmark row remains; only display is suppressed). Soft-
 * deleted posts are excluded too. Private content and followers-only posts
 * from unfollowed authors are hidden post-hoc.
 */
export async function listBookmarkedPosts(
  viewerId: string,
  options: ListOptions = {},
): Promise<PostPage> {
  const limit = clampLimit(options.limit);
  const cursor = options.cursor ?? null;

  const conditions = [
    eq(postBookmarks.userId, viewerId),
    isNull(posts.deletedAt),
    // Visibility filter: either public on a public author, or the viewer is
    // the author, or the viewer follows the author (followers posts allowed).
    sql`(
      (${users.profileVisibility} = 'public' AND ${posts.visibility} = 'public')
      OR ${posts.authorId} = ${viewerId}
      OR ${posts.authorId} IN (
        SELECT ${follows.followeeId} FROM ${follows}
        WHERE ${follows.followerId} = ${viewerId}
      )
    )`,
    sql`${posts.authorId} NOT IN (
      SELECT ${blockedUsers.blockedId} FROM ${blockedUsers} WHERE ${blockedUsers.blockerId} = ${viewerId}
      UNION
      SELECT ${blockedUsers.blockerId} FROM ${blockedUsers} WHERE ${blockedUsers.blockedId} = ${viewerId}
    )`,
  ];
  const c = decodeCursor(cursor);
  if (c) {
    conditions.push(
      c.id !== null
        ? sql`(${postBookmarks.createdAt} < ${c.createdAt} OR (${postBookmarks.createdAt} = ${c.createdAt} AND ${posts.id} < ${c.id}))`
        : sql`${postBookmarks.createdAt} < ${c.createdAt}`,
    );
  }

  const rows = await db
    .select({
      id: posts.id,
      authorId: posts.authorId,
      content: posts.content,
      visibility: posts.visibility,
      imageUrl: posts.imageUrl,
      linkPreview: posts.linkPreview,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
      bookmarkedAt: postBookmarks.createdAt,
    })
    .from(postBookmarks)
    .innerJoin(posts, eq(posts.id, postBookmarks.postId))
    .innerJoin(users, eq(users.id, posts.authorId))
    .where(and(...conditions))
    .orderBy(desc(postBookmarks.createdAt), desc(posts.id))
    .limit(limit + 1);

  const last = rows.length > limit ? rows[limit - 1] : null;
  const nextCursor = last ? encodeCursor(last.bookmarkedAt, last.id) : null;
  const pageRows = rows.slice(0, limit).map((r) => ({
    id: r.id,
    authorId: r.authorId,
    content: r.content,
    visibility: r.visibility,
    imageUrl: r.imageUrl,
    linkPreview: r.linkPreview,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
  return {
    posts: await enrichPostRows(pageRows, viewerId),
    nextCursor,
  };
}

/**
 * Explore feed — public posts by users with public profiles, newest first.
 *
 * Simpler than the home feed: both visibility axes are hard-filtered to
 * 'public', so no follower lookup is needed. Join is against users to read
 * profileVisibility; Drizzle emits a single query. Available to anonymous
 * viewers (viewerId null) — isLikedByViewer is false for the anon case.
 */
export async function listExploreFeed(
  viewerId: string | null,
  options: ListOptions = {},
): Promise<PostPage> {
  const limit = clampLimit(options.limit);
  const cursor = options.cursor ?? null;

  const conditions = [
    isNull(posts.deletedAt),
    eq(posts.visibility, 'public'),
    eq(users.profileVisibility, 'public'),
  ];
  // Signed-in viewers: exclude posts from/by blocked users.
  if (viewerId !== null) {
    conditions.push(
      sql`${posts.authorId} NOT IN (
        SELECT ${blockedUsers.blockedId} FROM ${blockedUsers} WHERE ${blockedUsers.blockerId} = ${viewerId}
        UNION
        SELECT ${blockedUsers.blockerId} FROM ${blockedUsers} WHERE ${blockedUsers.blockedId} = ${viewerId}
      )`,
    );
  }
  const c = decodeCursor(cursor);
  if (c) {
    conditions.push(
      c.id !== null
        ? sql`(${posts.createdAt} < ${c.createdAt} OR (${posts.createdAt} = ${c.createdAt} AND ${posts.id} < ${c.id}))`
        : sql`${posts.createdAt} < ${c.createdAt}`,
    );
  }

  const rows = await db
    .select({
      id: posts.id,
      authorId: posts.authorId,
      content: posts.content,
      visibility: posts.visibility,
      imageUrl: posts.imageUrl,
      linkPreview: posts.linkPreview,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
    })
    .from(posts)
    .innerJoin(users, eq(users.id, posts.authorId))
    .where(and(...conditions))
    .orderBy(desc(posts.createdAt), desc(posts.id))
    .limit(limit + 1);

  const last = rows.length > limit ? rows[limit - 1] : null;
  const nextCursor = last ? encodeCursor(last.createdAt, last.id) : null;
  return {
    posts: await enrichPostRows(rows.slice(0, limit), viewerId),
    nextCursor,
  };
}
