import { v4 as uuidv4 } from 'uuid';
import { and, asc, eq, sql, inArray, isNull } from 'drizzle-orm';
import { db } from '@/lib/db';
import { comments, posts, users } from '@/lib/db/schema';
import { AppError, ForbiddenError, NotFoundError } from '@/lib/errors';
import { assertPostVisible, encodeCursor, decodeCursor } from '@/services/post.service';
import { notifyIfInAppEnabled, notifyIfEmailEnabled } from '@/services/notification.service';
import { mentionEmail } from '@/lib/email';
import type { CreateCommentInput, UpdateCommentInput } from '@/validators/comment.schema';

/** Extract @Name mentions from comment text. Returns deduplicated display names. */
function extractMentionedNames(text: string): string[] {
  const matches = text.matchAll(/@([\w][\w\s]{0,28}[\w]|[\w]+)/g);
  const names = new Set<string>();
  for (const m of matches) {
    if (m[1]) names.add(m[1].trim());
  }
  return [...names];
}

/**
 * Social / Community content — threaded comments on posts.
 *
 * Visibility: you can only create or read comments on a post you can see.
 * The first call in every exported function is getPost(postId, viewerId),
 * which throws NotFoundError for any mismatch (soft-delete, followers-only
 * post the viewer cannot see, private author, missing post). This keeps
 * comment enumeration consistent with post enumeration.
 *
 * Threading: a single self-ref parent_id gives two-level threading (top
 * level + replies). Deeper nesting is permitted but the UI layer may flatten.
 * When a parent comment is soft-deleted its content is hidden, but replies
 * remain visible under a placeholder — callers see `deleted: true` on the
 * returned shape.
 */

export interface CommentSummary {
  id: string;
  postId: string;
  authorId: string;
  parentId: string | null;
  content: string | null;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 50;

function clampLimit(limit: number | undefined): number {
  if (!limit || limit <= 0) return DEFAULT_LIMIT;
  return Math.min(limit, MAX_LIMIT);
}

interface RawCommentRow {
  id: string;
  postId: string;
  authorId: string;
  parentId: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

function toSummary(row: RawCommentRow): CommentSummary {
  return {
    id: row.id,
    postId: row.postId,
    authorId: row.authorId,
    parentId: row.parentId,
    content: row.deletedAt ? null : row.content,
    deleted: row.deletedAt !== null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function createComment(
  authorId: string,
  postId: string,
  input: CreateCommentInput,
): Promise<CommentSummary> {
  // Visibility check — throws NotFoundError for invisible / missing post.
  await assertPostVisible(postId, authorId);

  // If replying, verify the parent lives on this post and is not deleted.
  if (input.parentId) {
    const [parent] = await db
      .select({
        id: comments.id,
        postId: comments.postId,
        deletedAt: comments.deletedAt,
      })
      .from(comments)
      .where(eq(comments.id, input.parentId))
      .limit(1);
    if (!parent || parent.deletedAt !== null || parent.postId !== postId) {
      throw new AppError('VALIDATION_ERROR', 'Parent comment not found on this post', 422);
    }
  }

  const now = new Date().toISOString();
  const id = uuidv4();

  const [inserted] = await db
    .insert(comments)
    .values({
      id,
      postId,
      authorId,
      parentId: input.parentId ?? null,
      content: input.content,
      createdAt: now,
      updatedAt: now,
    })
    .returning({
      id: comments.id,
      postId: comments.postId,
      authorId: comments.authorId,
      parentId: comments.parentId,
      content: comments.content,
      createdAt: comments.createdAt,
      updatedAt: comments.updatedAt,
      deletedAt: comments.deletedAt,
    });

  if (!inserted) throw new Error('Comment insert returned no row');

  // Notify the appropriate recipient:
  //   - reply  -> parent comment's author
  //   - top-level -> post's author
  // notifyIfInAppEnabled skips self-notifications so there's no need to guard here.
  const [actor] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, authorId))
    .limit(1);
  const actorName = actor?.name ?? 'Someone';

  if (input.parentId) {
    const [parent] = await db
      .select({ authorId: comments.authorId })
      .from(comments)
      .where(eq(comments.id, input.parentId))
      .limit(1);
    if (parent) {
      await notifyIfInAppEnabled(
        parent.authorId,
        authorId,
        'social_reply',
        `${actorName} replied to your comment`,
        input.content.slice(0, 200),
        `/posts/${postId}`,
      );
    }
  } else {
    const [post] = await db
      .select({ authorId: posts.authorId })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);
    if (post) {
      await notifyIfInAppEnabled(
        post.authorId,
        authorId,
        'social_comment',
        `${actorName} commented on your post`,
        input.content.slice(0, 200),
        `/posts/${postId}`,
      );
    }
  }

  // Send mention emails for any @Name references in the comment.
  const mentionedNames = extractMentionedNames(input.content);
  if (mentionedNames.length > 0) {
    const mentionedUsers = await db
      .select({ id: users.id, name: users.name })
      .from(users)
      .where(and(inArray(users.name, mentionedNames), isNull(users.deletedAt)));

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    const postUrl = `${appUrl}/posts/${postId}`;
    const excerpt = input.content.slice(0, 200);

    for (const mentioned of mentionedUsers) {
      if (mentioned.id === authorId) continue;
      try {
        await assertPostVisible(postId, mentioned.id);
      } catch (error) {
        if (error instanceof NotFoundError || error instanceof ForbiddenError) continue;
        throw error;
      }
      await notifyIfInAppEnabled(
        mentioned.id,
        authorId,
        'social_mention',
        `${actorName} mentioned you`,
        excerpt,
        postUrl,
      );
      await notifyIfEmailEnabled(
        mentioned.id,
        authorId,
        'social_mention',
        mentionEmail(actorName, postUrl, excerpt),
      );
    }
  }

  return toSummary(inserted);
}

async function loadOwnedComment(authorId: string, commentId: string) {
  const [row] = await db
    .select({
      id: comments.id,
      postId: comments.postId,
      authorId: comments.authorId,
      deletedAt: comments.deletedAt,
    })
    .from(comments)
    .where(eq(comments.id, commentId))
    .limit(1);
  if (!row || row.deletedAt !== null) throw new NotFoundError('Comment', commentId);
  if (row.authorId !== authorId) {
    throw new ForbiddenError('You do not have permission to modify this comment');
  }
  return row;
}

export async function updateComment(
  authorId: string,
  commentId: string,
  input: UpdateCommentInput,
): Promise<CommentSummary> {
  const owned = await loadOwnedComment(authorId, commentId);
  // The post must still be visible to the author at edit time.
  await assertPostVisible(owned.postId, authorId);

  const [row] = await db
    .update(comments)
    .set({
      content: input.content,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(comments.id, commentId))
    .returning({
      id: comments.id,
      postId: comments.postId,
      authorId: comments.authorId,
      parentId: comments.parentId,
      content: comments.content,
      createdAt: comments.createdAt,
      updatedAt: comments.updatedAt,
      deletedAt: comments.deletedAt,
    });
  if (!row) throw new NotFoundError('Comment', commentId);
  return toSummary(row);
}

/** Soft-delete. Replies under this comment are preserved. */
export async function deleteComment(authorId: string, commentId: string): Promise<void> {
  await loadOwnedComment(authorId, commentId);
  await db
    .update(comments)
    .set({ deletedAt: new Date().toISOString() })
    .where(eq(comments.id, commentId));
}

interface ListOptions {
  limit?: number;
  cursor?: string | null;
}

export interface CommentPage {
  comments: CommentSummary[];
  nextCursor: string | null;
}

/**
 * Lists comments on a post. Threading is left to the caller — rows include
 * parentId so the UI can nest. Ordered oldest-first to preserve thread order.
 * Soft-deleted comments appear with deleted=true and content=null so the
 * client can render a "comment removed" placeholder without breaking replies.
 */
export async function listCommentsForPost(
  postId: string,
  viewerId: string | null,
  options: ListOptions = {},
): Promise<CommentPage> {
  // Throws NotFoundError if the post is invisible / missing.
  await assertPostVisible(postId, viewerId);

  const limit = clampLimit(options.limit);
  const cursor = options.cursor ?? null;

  const conditions = [eq(comments.postId, postId)];
  // Composite ascending cursor: rows newer than cursor OR same-timestamp-and-greater-id.
  // Legacy bare-timestamp cursors (pre-1.2.11, id=null) drop the secondary clause
  // and use timestamp-only semantics — using id='' as a sentinel here would make
  // `id > ''` true for every same-timestamp row and re-emit boundary rows.
  const c = decodeCursor(cursor);
  if (c) {
    conditions.push(
      c.id !== null
        ? sql`(${comments.createdAt} > ${c.createdAt} OR (${comments.createdAt} = ${c.createdAt} AND ${comments.id} > ${c.id}))`
        : sql`${comments.createdAt} > ${c.createdAt}`,
    );
  }
  // Intentionally include soft-deleted rows (so replies remain anchored).

  const rows = await db
    .select({
      id: comments.id,
      postId: comments.postId,
      authorId: comments.authorId,
      parentId: comments.parentId,
      content: comments.content,
      createdAt: comments.createdAt,
      updatedAt: comments.updatedAt,
      deletedAt: comments.deletedAt,
    })
    .from(comments)
    .where(and(...conditions))
    .orderBy(asc(comments.createdAt), asc(comments.id))
    .limit(limit + 1);

  const last = rows.length > limit ? rows[limit - 1] : null;
  const nextCursor = last ? encodeCursor(last.createdAt, last.id) : null;
  return {
    comments: rows.slice(0, limit).map((r) => toSummary(r)),
    nextCursor,
  };
}
