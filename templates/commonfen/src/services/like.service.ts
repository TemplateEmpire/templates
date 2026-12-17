import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { postLikes, posts, users } from '@/lib/db/schema';
import { assertPostVisible } from '@/services/post.service';
import { notifyIfInAppEnabled } from '@/services/notification.service';

/**
 * Like / unlike a post. Both verbs are idempotent.
 *
 * Visibility is enforced via post.service.getPost() — attempting to like a
 * post you cannot see returns 404 (NotFoundError), identical to "post does
 * not exist". This keeps the enumeration-guard consistent across the API.
 *
 * Self-likes are permitted (by design — the owner always sees their post).
 */

export async function likePost(
  userId: string,
  postId: string,
): Promise<{ liked: true }> {
  // Throws NotFoundError if the post is missing or invisible to this user.
  // Covers profile visibility + post visibility + soft-delete.
  await assertPostVisible(postId, userId);

  const inserted = await db
    .insert(postLikes)
    .values({
      userId,
      postId,
      createdAt: new Date().toISOString(),
    })
    .onConflictDoNothing({ target: [postLikes.userId, postLikes.postId] })
    .returning({ userId: postLikes.userId });

  // Only notify on a fresh like. Look up the author + actor name in one shot.
  if (inserted.length > 0) {
    const [row] = await db
      .select({
        authorId: posts.authorId,
        actorName: users.name,
      })
      .from(posts)
      .innerJoin(users, eq(users.id, userId))
      .where(eq(posts.id, postId))
      .limit(1);

    if (row) {
      await notifyIfInAppEnabled(
        row.authorId,
        userId,
        'social_like',
        `${row.actorName ?? 'Someone'} liked your post`,
        undefined,
        `/posts/${postId}`,
      );
    }
  }

  return { liked: true };
}

export async function unlikePost(
  userId: string,
  postId: string,
): Promise<{ unliked: boolean }> {
  // No visibility check on unlike — a user who somehow has a like row can
  // always remove it, even if the post is now hidden from them.
  const deleted = await db
    .delete(postLikes)
    .where(and(eq(postLikes.userId, userId), eq(postLikes.postId, postId)))
    .returning({ userId: postLikes.userId });
  return { unliked: deleted.length > 0 };
}
