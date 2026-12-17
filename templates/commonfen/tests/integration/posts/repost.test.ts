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
import { follow } from '@/services/follow.service';
import { repostPost, unrepostPost, listUserReposts } from '@/services/repost.service';

describe('repost', () => {
  let authorId: string;
  let viewerId: string;

  beforeEach(async () => {
    await db.delete(schema.postReposts);
    await db.delete(schema.postHashtags);
    await db.delete(schema.postBookmarks);
    await db.delete(schema.postLikes);
    await db.delete(schema.comments);
    await db.delete(schema.posts);
    await db.delete(schema.follows);
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);

    const author = await register({
      email: 'author@example.com',
      password: 'SecureP@ss123!',
      name: 'Author',
    });
    const viewer = await register({
      email: 'viewer@example.com',
      password: 'SecureP@ss123!',
      name: 'Viewer',
    });
    authorId = author.user.id;
    viewerId = viewer.user.id;
  });

  it('creates a repost and surfaces repostCount on the original post', async () => {
    const post = await createPost(authorId, { content: 'Hello world' });
    expect(post.repostCount).toBe(0);
    expect(post.isRepostedByViewer).toBe(false);

    await repostPost(viewerId, post.id);

    const after = await import('@/services/post.service').then((m) =>
      m.getPost(post.id, viewerId),
    );
    expect(after.repostCount).toBe(1);
    expect(after.isRepostedByViewer).toBe(true);
  });

  it('throws ConflictError when reposting the same post twice', async () => {
    const post = await createPost(authorId, { content: 'Duplicate repost test' });
    await repostPost(viewerId, post.id);
    await expect(repostPost(viewerId, post.id)).rejects.toThrow('already reposted');
  });

  it('unrepost removes the repost and decrements count', async () => {
    const post = await createPost(authorId, { content: 'Will unrepost' });
    await repostPost(viewerId, post.id);

    await unrepostPost(viewerId, post.id);

    const after = await import('@/services/post.service').then((m) =>
      m.getPost(post.id, viewerId),
    );
    expect(after.repostCount).toBe(0);
    expect(after.isRepostedByViewer).toBe(false);
  });

  it('unrepost is idempotent (no error when not reposted)', async () => {
    const post = await createPost(authorId, { content: 'Never reposted' });
    await expect(unrepostPost(viewerId, post.id)).resolves.toBeUndefined();
  });

  it('cannot repost a post that is not visible (followers-only from unfollowed public author)', async () => {
    const post = await createPost(authorId, { content: 'Followers only', visibility: 'followers' });
    await expect(repostPost(viewerId, post.id)).rejects.toThrow();
  });

  it('can repost a followers-only post when the viewer follows the author', async () => {
    await follow(viewerId, authorId);
    const post = await createPost(authorId, { content: 'Followers only', visibility: 'followers' });
    await expect(repostPost(viewerId, post.id)).resolves.toBeUndefined();
  });

  describe('listUserReposts', () => {
    it('returns posts the user has reposted', async () => {
      const post = await createPost(authorId, { content: 'Repostable' });
      await repostPost(viewerId, post.id);

      const page = await listUserReposts(viewerId, viewerId);
      expect(page.posts).toHaveLength(1);
      expect(page.posts[0]?.id).toBe(post.id);
      expect(page.posts[0]?.repostCount).toBe(1);
    });

    it('returns empty when the user has not reposted anything', async () => {
      const page = await listUserReposts(viewerId, null);
      expect(page.posts).toHaveLength(0);
      expect(page.nextCursor).toBeNull();
    });

    it('hides posts that became invisible (followers-only from unfollowed author)', async () => {
      // Viewer follows author, reposts a followers-only post, then unfollows.
      await follow(viewerId, authorId);
      const post = await createPost(authorId, { content: 'Temp followers', visibility: 'followers' });
      await repostPost(viewerId, post.id);

      // Viewer no longer follows author — the post is now invisible.
      await import('@/services/follow.service').then((m) => m.unfollow(viewerId, authorId));

      // Anonymous viewer listing — should not see the followers-only post
      const page = await listUserReposts(viewerId, null);
      expect(page.posts.map((p) => p.id)).not.toContain(post.id);
    });

    it('respects the limit parameter', async () => {
      // Create 3 posts, repost all
      const p1 = await createPost(authorId, { content: 'Post 1' });
      const p2 = await createPost(authorId, { content: 'Post 2' });
      const p3 = await createPost(authorId, { content: 'Post 3' });
      await repostPost(viewerId, p1.id);
      await repostPost(viewerId, p2.id);
      await repostPost(viewerId, p3.id);

      const page = await listUserReposts(viewerId, viewerId, { limit: 2 });
      expect(page.posts).toHaveLength(2);
      expect(page.nextCursor).not.toBeNull();
    });

    it('isRepostedByViewer reflects current viewer state', async () => {
      const third = await register({
        email: 'third@example.com',
        password: 'SecureP@ss123!',
        name: 'Third',
      });
      const post = await createPost(authorId, { content: 'Third party post' });
      // third reposts the post; viewer has not
      await repostPost(third.user.id, post.id);

      const page = await listUserReposts(third.user.id, viewerId);
      expect(page.posts[0]?.isRepostedByViewer).toBe(false);

      // Now viewer also reposts
      await repostPost(viewerId, post.id);
      const page2 = await listUserReposts(third.user.id, viewerId);
      expect(page2.posts[0]?.isRepostedByViewer).toBe(true);
    });
  });
});
