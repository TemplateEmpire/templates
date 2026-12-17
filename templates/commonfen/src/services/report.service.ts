import { v4 as uuidv4 } from 'uuid';
import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { reports, comments, posts, users } from '@/lib/db/schema';
import { NotFoundError } from '@/lib/errors';
import { assertPostVisible, decodeCursor, deletePost, encodeCursor } from '@/services/post.service';
import { deleteComment } from '@/services/comment.service';

export type ReportTargetType = 'post' | 'comment';
export type ReportStatus = 'pending' | 'reviewed' | 'dismissed';

/**
 * File a content report. The target must be visible to the reporter at the
 * time of filing. Duplicate reports from the same user on the same target
 * are allowed — admins see the full picture.
 */
export async function reportContent(
  reporterId: string,
  targetType: ReportTargetType,
  targetId: string,
  reason: string,
): Promise<void> {
  if (targetType === 'post') {
    await assertPostVisible(targetId, reporterId);
  } else {
    const [comment] = await db
      .select({ id: comments.id, postId: comments.postId, deletedAt: comments.deletedAt })
      .from(comments)
      .where(eq(comments.id, targetId))
      .limit(1);
    if (!comment || comment.deletedAt !== null) throw new NotFoundError('Comment', targetId);
    await assertPostVisible(comment.postId, reporterId);
  }

  await db.insert(reports).values({
    id: uuidv4(),
    reporterId,
    targetType,
    targetId,
    reason: reason.trim(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  });
}

export interface ReportRow {
  id: string;
  reporterId: string | null;
  targetType: string;
  targetId: string;
  reason: string;
  status: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  /** What was reported, so admins can judge it without leaving the queue. */
  content: { text: string; authorName: string; postId: string; removed: boolean } | null;
}

export interface ReportPage {
  reports: ReportRow[];
  nextCursor: string | null;
}

/**
 * List all reports for admin review, oldest-pending first so the queue
 * drains in FIFO order. Optional filter by status.
 *
 * Cursor is the composite `<isoTimestamp>|<id>` keyset that all paginated
 * services use — see `encodeCursor` / `decodeCursor` in `post.service.ts`.
 * Pre-1.2.11 bare-timestamp cursors are accepted via `decodeCursor`'s
 * `id=null` legacy branch and fall back to timestamp-only semantics.
 */
export async function listReports(
  options: { status?: ReportStatus; limit?: number; cursor?: string | null } = {},
): Promise<ReportPage> {
  const MAX_LIMIT = 100;
  const DEFAULT_LIMIT = 50;
  const limit = Math.min(Math.max(options.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);

  const conditions = [];
  if (options.status) conditions.push(eq(reports.status, options.status));
  // Composite ascending cursor — `eq(createdAt, cursor)` was a v1.2.10 bug
  // that returned only rows with that exact timestamp.
  const c = decodeCursor(options.cursor ?? null);
  if (c) {
    conditions.push(
      c.id !== null
        ? sql`(${reports.createdAt} > ${c.createdAt} OR (${reports.createdAt} = ${c.createdAt} AND ${reports.id} > ${c.id}))`
        : sql`${reports.createdAt} > ${c.createdAt}`,
    );
  }

  const rows = await db
    .select({
      id: reports.id,
      reporterId: reports.reporterId,
      targetType: reports.targetType,
      targetId: reports.targetId,
      reason: reports.reason,
      status: reports.status,
      reviewedBy: reports.reviewedBy,
      reviewedAt: reports.reviewedAt,
      createdAt: reports.createdAt,
    })
    .from(reports)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(asc(reports.createdAt), asc(reports.id))
    .limit(limit + 1);

  const last = rows.length > limit ? rows[limit - 1] : null;
  const nextCursor = last ? encodeCursor(last.createdAt, last.id) : null;
  const page = rows.slice(0, limit);
  const content = await loadReportedContent(page);
  return {
    reports: page.map((row) => ({ ...row, content: content.get(row.targetId) ?? null })),
    nextCursor,
  };
}

async function loadReportedContent(
  rows: { targetType: string; targetId: string }[],
): Promise<Map<string, NonNullable<ReportRow['content']>>> {
  const idsOf = (type: ReportTargetType) => rows.filter((row) => row.targetType === type).map((row) => row.targetId);
  const postIds = idsOf('post');
  const commentIds = idsOf('comment');

  const [postRows, commentRows] = await Promise.all([
    postIds.length === 0 ? [] : db
      .select({ id: posts.id, postId: posts.id, text: posts.content, authorName: users.name, deletedAt: posts.deletedAt })
      .from(posts)
      .innerJoin(users, eq(users.id, posts.authorId))
      .where(inArray(posts.id, postIds)),
    commentIds.length === 0 ? [] : db
      .select({ id: comments.id, postId: comments.postId, text: comments.content, authorName: users.name, deletedAt: comments.deletedAt })
      .from(comments)
      .innerJoin(users, eq(users.id, comments.authorId))
      .where(inArray(comments.id, commentIds)),
  ]);

  return new Map([...postRows, ...commentRows].map((row) => [
    row.id,
    { text: row.text, authorName: row.authorName, postId: row.postId, removed: row.deletedAt !== null },
  ]));
}

/** Admin: take down the reported post or comment and close every report about it. */
export async function removeReportedContent(adminId: string, reportId: string): Promise<void> {
  const [report] = await db
    .select({ targetType: reports.targetType, targetId: reports.targetId })
    .from(reports)
    .where(eq(reports.id, reportId))
    .limit(1);
  if (!report) throw new NotFoundError('Report', reportId);

  if (report.targetType === 'post') {
    const [post] = await db
      .select({ authorId: posts.authorId, deletedAt: posts.deletedAt })
      .from(posts)
      .where(eq(posts.id, report.targetId))
      .limit(1);
    if (post && post.deletedAt === null) await deletePost(post.authorId, report.targetId);
  } else {
    const [comment] = await db
      .select({ authorId: comments.authorId, deletedAt: comments.deletedAt })
      .from(comments)
      .where(eq(comments.id, report.targetId))
      .limit(1);
    if (comment && comment.deletedAt === null) await deleteComment(comment.authorId, report.targetId);
  }

  await db
    .update(reports)
    .set({ status: 'reviewed', reviewedBy: adminId, reviewedAt: new Date().toISOString() })
    .where(and(eq(reports.targetType, report.targetType), eq(reports.targetId, report.targetId), eq(reports.status, 'pending')));
}

/** Admin: move a report to reviewed or dismissed, recording who reviewed it. */
export async function updateReportStatus(
  adminId: string,
  reportId: string,
  status: 'reviewed' | 'dismissed',
): Promise<void> {
  const [report] = await db
    .select({ id: reports.id })
    .from(reports)
    .where(eq(reports.id, reportId))
    .limit(1);
  if (!report) throw new NotFoundError('Report', reportId);

  await db
    .update(reports)
    .set({ status, reviewedBy: adminId, reviewedAt: new Date().toISOString() })
    .where(eq(reports.id, reportId));
}
