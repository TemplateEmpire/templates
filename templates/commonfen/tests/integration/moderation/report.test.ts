// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const s = await import('@/lib/db/schema');
  const client = new PGlite();
  const db = drizzle(client, { schema: s });
  await migrate(db, { migrationsFolder: './src/lib/db/migrations' });
  return { db };
});

import { db } from '@/lib/db';
import { register } from '@/services/auth.service';
import { createPost } from '@/services/post.service';
import { createComment } from '@/services/comment.service';
import { reportContent, listReports, removeReportedContent, updateReportStatus } from '@/services/report.service';

describe('content reports', () => {
  let reporterId: string;
  let adminId: string;
  let authorId: string;
  let postId: string;
  let commentId: string;

  beforeEach(async () => {
    await db.delete(schema.reports);
    await db.delete(schema.postReposts);
    await db.delete(schema.postHashtags);
    await db.delete(schema.postBookmarks);
    await db.delete(schema.postLikes);
    await db.delete(schema.comments);
    await db.delete(schema.posts);
    await db.delete(schema.follows);
    await db.delete(schema.blockedUsers);
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);

    const reporter = await register({ email: 'reporter@example.com', password: 'SecureP@ss123!', name: 'Reporter' });
    const admin = await register({ email: 'admin@example.com', password: 'SecureP@ss123!', name: 'Admin' });
    const author = await register({ email: 'author@example.com', password: 'SecureP@ss123!', name: 'Author' });
    reporterId = reporter.user.id;
    adminId = admin.user.id;
    authorId = author.user.id;

    const post = await createPost(authorId, { content: 'Reportable content' });
    postId = post.id;
    const comment = await createComment(authorId, postId, { content: 'Bad comment' });
    commentId = comment.id;
  });

  it('can report a post', async () => {
    await expect(reportContent(reporterId, 'post', postId, 'Spam')).resolves.toBeUndefined();
    const page = await listReports();
    expect(page.reports).toHaveLength(1);
    expect(page.reports[0]?.targetType).toBe('post');
    expect(page.reports[0]?.targetId).toBe(postId);
    expect(page.reports[0]?.status).toBe('pending');
  });

  it('can report a comment', async () => {
    await expect(reportContent(reporterId, 'comment', commentId, 'Harassment')).resolves.toBeUndefined();
    const page = await listReports();
    expect(page.reports).toHaveLength(1);
    expect(page.reports[0]?.targetType).toBe('comment');
  });

  it('cannot report a non-existent post', async () => {
    await expect(
      reportContent(reporterId, 'post', '00000000-0000-0000-0000-000000000000', 'Test'),
    ).rejects.toThrow();
  });

  it('cannot report a non-existent comment', async () => {
    await expect(
      reportContent(reporterId, 'comment', '00000000-0000-0000-0000-000000000000', 'Test'),
    ).rejects.toThrow();
  });

  it('cannot report a comment on a post the reporter cannot see', async () => {
    const hiddenPost = await createPost(authorId, {
      content: 'Followers only',
      visibility: 'followers',
    });
    const hiddenComment = await createComment(authorId, hiddenPost.id, {
      content: 'Invisible to non-followers',
    });

    await expect(
      reportContent(reporterId, 'comment', hiddenComment.id, 'Harassment'),
    ).rejects.toThrow();
  });

  it('duplicate reports from the same user are allowed', async () => {
    await reportContent(reporterId, 'post', postId, 'First report');
    await reportContent(reporterId, 'post', postId, 'Second report');
    const page = await listReports();
    expect(page.reports).toHaveLength(2);
  });

  describe('listReports', () => {
    it('returns all pending reports when no filter', async () => {
      await reportContent(reporterId, 'post', postId, 'Spam');
      await reportContent(reporterId, 'comment', commentId, 'Hate');
      const page = await listReports();
      expect(page.reports).toHaveLength(2);
    });

    it('filters by status', async () => {
      await reportContent(reporterId, 'post', postId, 'Spam');
      const { reports: pending } = await listReports({ status: 'pending' });
      expect(pending).toHaveLength(1);
      const { reports: reviewed } = await listReports({ status: 'reviewed' });
      expect(reviewed).toHaveLength(0);
    });
  });

  describe('updateReportStatus', () => {
    it('admin can mark a report as reviewed', async () => {
      await reportContent(reporterId, 'post', postId, 'Spam');
      const { reports: before } = await listReports();
      const reportId = before[0]!.id;

      await updateReportStatus(adminId, reportId, 'reviewed');

      const { reports: after } = await listReports({ status: 'reviewed' });
      expect(after).toHaveLength(1);
      expect(after[0]?.reviewedBy).toBe(adminId);
      expect(after[0]?.reviewedAt).not.toBeNull();
    });

    it('admin can dismiss a report', async () => {
      await reportContent(reporterId, 'post', postId, 'False flag');
      const { reports: before } = await listReports();
      await updateReportStatus(adminId, before[0]!.id, 'dismissed');
      const { reports: dismissed } = await listReports({ status: 'dismissed' });
      expect(dismissed).toHaveLength(1);
    });

    it('throws NotFoundError for unknown report id', async () => {
      await expect(
        updateReportStatus(adminId, '00000000-0000-0000-0000-000000000000', 'reviewed'),
      ).rejects.toThrow();
    });
  });

  it('shows admins what was reported and who wrote it', async () => {
    await reportContent(reporterId, 'comment', commentId, 'Harassment');
    const [report] = (await listReports()).reports;
    expect(report?.content).toEqual({ text: 'Bad comment', authorName: 'Author', postId, removed: false });
  });

  it('takes down reported content and closes every report about it', async () => {
    await reportContent(reporterId, 'post', postId, 'Spam');
    await reportContent(adminId, 'post', postId, 'Also spam');
    const [report] = (await listReports({ status: 'pending' })).reports;

    await removeReportedContent(adminId, report!.id);

    expect((await listReports({ status: 'pending' })).reports).toHaveLength(0);
    const reviewed = (await listReports({ status: 'reviewed' })).reports;
    expect(reviewed).toHaveLength(2);
    expect(reviewed[0]?.content?.removed).toBe(true);
    await expect(reportContent(reporterId, 'post', postId, 'Gone')).rejects.toThrow();
  });
});
