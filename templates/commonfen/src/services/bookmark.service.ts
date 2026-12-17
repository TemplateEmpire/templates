import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { postBookmarks } from '@/lib/db/schema';
import { assertPostVisible } from '@/services/post.service';

/**
 * Bookmark / unbookmark a post. Both verbs are idempotent.
 *
 * Visibility is enforced via assertPostVisible — you can only bookmark a
 * post you can currently see. If visibility changes later (author goes
 * private, post flipped to followers-only and you're not a follower), the
 * row persists but listBookmarkedPosts will filter the post out of display.
 */

export async function bookmarkPost(
  userId: string,
  postId: string,
): Promise<{ bookmarked: true }> {
  await assertPostVisible(postId, userId);

  await db
    .insert(postBookmarks)
    .values({
      userId,
      postId,
      createdAt: new Date().toISOString(),
    })
    .onConflictDoNothing({ target: [postBookmarks.userId, postBookmarks.postId] });

  return { bookmarked: true };
}

export async function unbookmarkPost(
  userId: string,
  postId: string,
): Promise<{ unbookmarked: boolean }> {
  const deleted = await db
    .delete(postBookmarks)
    .where(and(eq(postBookmarks.userId, userId), eq(postBookmarks.postId, postId)))
    .returning({ userId: postBookmarks.userId });
  return { unbookmarked: deleted.length > 0 };
}
