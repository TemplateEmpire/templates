import { and, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { postReposts, postLikes, postBookmarks, posts, users, follows, blockedUsers } from '@/lib/db/schema';
import { ConflictError } from '@/lib/errors';
import { assertPostVisible } from '@/services/post.service';
import type { PostSummary } from '@/services/post.service';
import { getHashtagsForPosts } from '@/services/hashtag.service';
import { notifyIfInAppEnabled } from '@/services/notification.service';

/**
 * Repost (share) a post to the viewer's own profile timeline. A user may
 * repost each post at most once. Attempting to repost again returns a 409.
 * Self-repost is allowed (sharing your own post is unusual but harmless).
 *
 * Visibility rules: the post must be visible to the reposter at the time of
 * the action. Once reposted, the repost record itself is not affected if the
 * original post later becomes private — but the original post's content won't
 * render for viewers who can't see it.
 */
export async function repostPost(reposterId: string, originalPostId: string): Promise<void> {
  await assertPostVisible(originalPostId, reposterId);

  const existing = await db
    .select({ reposterId: postReposts.reposterId })
    .from(postReposts)
    .where(
      and(
        eq(postReposts.reposterId, reposterId),
        eq(postReposts.originalPostId, originalPostId),
      ),
    )
    .limit(1);

  if (existing.length > 0) {
    throw new ConflictError('ALREADY_REPOSTED', 'You have already reposted this post');
  }

  await db.insert(postReposts).values({
    reposterId,
    originalPostId,
    createdAt: new Date().toISOString(),
  });

  // Notify the original author (best-effort; failures don't block the repost).
  const [originalPost] = await db
    .select({ authorId: posts.authorId, content: posts.content })
    .from(posts)
    .where(eq(posts.id, originalPostId))
    .limit(1);
  const [reposter] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, reposterId))
    .limit(1);

  if (originalPost && reposter && originalPost.authorId !== reposterId) {
    await notifyIfInAppEnabled(
      originalPost.authorId,
      reposterId,
      'social_repost',
      `${reposter.name} reposted your post`,
      originalPost.content.slice(0, 200),
      `/posts/${originalPostId}`,
    );
  }
}

/** Remove a repost. Idempotent — no error if the repost does not exist. */
export async function unrepostPost(reposterId: string, originalPostId: string): Promise<void> {
  await db
    .delete(postReposts)
    .where(
      and(
        eq(postReposts.reposterId, reposterId),
        eq(postReposts.originalPostId, originalPostId),
      ),
    );
}

export interface RepostPage {
  posts: PostSummary[];
  nextCursor: string | null;
}

/**
 * Posts that `userId` has reposted, newest-reposted first.
 * Visibility: only posts the viewer can currently see are included (same
 * two-layer visibility matrix as other list endpoints).
 */
export async function listUserReposts(
  userId: string,
  viewerId: string | null,
  options: { limit?: number; cursor?: string | null } = {},
): Promise<RepostPage> {
  const MAX_LIMIT = 50;
  const DEFAULT_LIMIT = 20;
  const limit = Math.min(Math.max(options.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
  const cursor = options.cursor ?? null;

  const conditions = [
    eq(postReposts.reposterId, userId),
    isNull(posts.deletedAt),
    // Visibility: public post on public author, OR viewer is the post author,
    // OR viewer follows the post author.
    sql`(
      (${users.profileVisibility} = 'public' AND ${posts.visibility} = 'public')
      OR ${posts.authorId} = ${viewerId ?? ''}
      OR ${posts.authorId} IN (
        SELECT ${follows.followeeId} FROM ${follows}
        WHERE ${follows.followerId} = ${viewerId ?? ''}
      )
    )`,
  ];
  if (viewerId) {
    conditions.push(
      sql`${posts.authorId} NOT IN (
        SELECT ${blockedUsers.blockedId} FROM ${blockedUsers} WHERE ${blockedUsers.blockerId} = ${viewerId}
        UNION
        SELECT ${blockedUsers.blockerId} FROM ${blockedUsers} WHERE ${blockedUsers.blockedId} = ${viewerId}
      )`,
      sql`${userId} NOT IN (
        SELECT ${blockedUsers.blockedId} FROM ${blockedUsers} WHERE ${blockedUsers.blockerId} = ${viewerId}
        UNION
        SELECT ${blockedUsers.blockerId} FROM ${blockedUsers} WHERE ${blockedUsers.blockedId} = ${viewerId}
      )`,
    );
  }
  if (cursor) conditions.push(sql`${postReposts.createdAt} < ${cursor}`);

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
      repostedAt: postReposts.createdAt,
    })
    .from(postReposts)
    .innerJoin(posts, eq(posts.id, postReposts.originalPostId))
    .innerJoin(users, eq(users.id, posts.authorId))
    .where(and(...conditions))
    .orderBy(desc(postReposts.createdAt))
    .limit(limit + 1);

  const nextCursor = rows.length > limit ? (rows[limit - 1]?.repostedAt ?? null) : null;
  const pageRows = rows.slice(0, limit);
  const postIds = pageRows.map((r) => r.id);

  if (postIds.length === 0) return { posts: [], nextCursor: null };

  const [likeCountRows, viewerLikeRows, viewerBookmarkRows, viewerRepostRows, tagsByPost] =
    await Promise.all([
      db
        .select({ postId: postLikes.postId, count: sql<number>`count(*)::int` })
        .from(postLikes)
        .where(inArray(postLikes.postId, postIds))
        .groupBy(postLikes.postId),
      viewerId
        ? db
            .select({ postId: postLikes.postId })
            .from(postLikes)
            .where(and(eq(postLikes.userId, viewerId), inArray(postLikes.postId, postIds)))
        : Promise.resolve([]),
      viewerId
        ? db
            .select({ postId: postBookmarks.postId })
            .from(postBookmarks)
            .where(
              and(eq(postBookmarks.userId, viewerId), inArray(postBookmarks.postId, postIds)),
            )
        : Promise.resolve([]),
      viewerId
        ? db
            .select({ originalPostId: postReposts.originalPostId })
            .from(postReposts)
            .where(
              and(
                eq(postReposts.reposterId, viewerId),
                inArray(postReposts.originalPostId, postIds),
              ),
            )
        : Promise.resolve([]),
      getHashtagsForPosts(postIds),
    ]);

  const likeCounts = new Map<string, number>(
    likeCountRows.map((r) => [r.postId, Number(r.count)]),
  );
  const viewerLiked = new Set(viewerLikeRows.map((r) => r.postId));
  const viewerBookmarked = new Set(viewerBookmarkRows.map((r) => r.postId));
  const viewerReposted = new Set(viewerRepostRows.map((r) => r.originalPostId));

  // Repost counts for these posts (from the same table)
  const repostCountRows = await db
    .select({ originalPostId: postReposts.originalPostId, count: sql<number>`count(*)::int` })
    .from(postReposts)
    .where(inArray(postReposts.originalPostId, postIds))
    .groupBy(postReposts.originalPostId);
  const repostCounts = new Map<string, number>(
    repostCountRows.map((r) => [r.originalPostId, Number(r.count)]),
  );

  return {
    posts: pageRows.map((r) => ({
      id: r.id,
      authorId: r.authorId,
      content: r.content,
      visibility: r.visibility === 'followers' ? 'followers' : 'public',
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      likeCount: likeCounts.get(r.id) ?? 0,
      isLikedByViewer: viewerLiked.has(r.id),
      isBookmarkedByViewer: viewerBookmarked.has(r.id),
      repostCount: repostCounts.get(r.id) ?? 0,
      isRepostedByViewer: viewerReposted.has(r.id),
      hashtags: tagsByPost.get(r.id) ?? [],
      imageUrl: r.imageUrl ?? null,
      linkPreview: r.linkPreview ?? null,
    })),
    nextCursor,
  };
}
