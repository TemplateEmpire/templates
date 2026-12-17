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
import { follow } from '@/services/follow.service';
import { updateProfile } from '@/services/user.service';
import {
  createPost,
  deletePost,
  listExploreFeed,
  listHomeFeed,
} from '@/services/post.service';
import { likePost } from '@/services/like.service';

describe('feeds', () => {
  let alice: string;
  let bob: string;
  let carol: string;

  beforeEach(async () => {
    await db.delete(schema.comments);
    await db.delete(schema.postLikes);
    await db.delete(schema.posts);
    await db.delete(schema.follows);
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);

    const a = await register({ email: 'alice@example.com', password: 'SecureP@ss123!', name: 'Alice' });
    const b = await register({ email: 'bob@example.com', password: 'SecureP@ss123!', name: 'Bob' });
    const c = await register({ email: 'carol@example.com', password: 'SecureP@ss123!', name: 'Carol' });
    alice = a.user.id;
    bob = b.user.id;
    carol = c.user.id;
  });

  describe('home feed', () => {
    it('returns only posts from viewer + users they follow', async () => {
      await createPost(alice, { content: 'from alice (followed)' });
      await createPost(bob, { content: 'from bob (viewer)' });
      await createPost(carol, { content: 'from carol (not followed)' });
      await follow(bob, alice);

      const page = await listHomeFeed(bob);
      const contents = page.posts.map((p) => p.content);
      expect(contents).toContain('from alice (followed)');
      expect(contents).toContain('from bob (viewer)');
      expect(contents).not.toContain('from carol (not followed)');
    });

    it('includes followers-only posts from followed users', async () => {
      await follow(bob, alice);
      await createPost(alice, { content: 'pub', visibility: 'public' });
      await createPost(alice, { content: 'followers', visibility: 'followers' });

      const page = await listHomeFeed(bob);
      const contents = page.posts.map((p) => p.content).sort();
      expect(contents).toEqual(['followers', 'pub']);
    });

    it('newest first', async () => {
      const first = await createPost(alice, { content: 'first' });
      await new Promise((resolve) => setTimeout(resolve, 10));
      const second = await createPost(alice, { content: 'second' });
      await follow(bob, alice);

      const page = await listHomeFeed(bob);
      expect(page.posts[0]?.id).toBe(second.id);
      expect(page.posts[1]?.id).toBe(first.id);
    });

    it('excludes soft-deleted posts', async () => {
      await follow(bob, alice);
      const keep = await createPost(alice, { content: 'keep' });
      const kill = await createPost(alice, { content: 'kill' });
      await deletePost(alice, kill.id);

      const page = await listHomeFeed(bob);
      expect(page.posts.map((p) => p.id)).toEqual([keep.id]);
    });

    it('populates likeCount and isLikedByViewer', async () => {
      await follow(bob, alice);
      const post = await createPost(alice, { content: 'hi' });
      await likePost(bob, post.id);
      await likePost(carol, post.id);

      const page = await listHomeFeed(bob);
      expect(page.posts[0]?.likeCount).toBe(2);
      expect(page.posts[0]?.isLikedByViewer).toBe(true);
    });

    it('empty feed when viewer follows no one and has no posts', async () => {
      await createPost(alice, { content: 'x' });
      const page = await listHomeFeed(bob);
      expect(page.posts).toEqual([]);
    });
  });

  describe('explore feed', () => {
    it('returns public posts from public authors, newest first', async () => {
      await createPost(alice, { content: 'a1' });
      await new Promise((resolve) => setTimeout(resolve, 10));
      await createPost(bob, { content: 'b1' });

      const page = await listExploreFeed(null);
      expect(page.posts.map((p) => p.content)).toEqual(['b1', 'a1']);
    });

    it('excludes followers-only posts', async () => {
      await createPost(alice, { content: 'pub' });
      await createPost(alice, { content: 'followers', visibility: 'followers' });

      const page = await listExploreFeed(null);
      const contents = page.posts.map((p) => p.content);
      expect(contents).toContain('pub');
      expect(contents).not.toContain('followers');
    });

    it('excludes posts by private authors', async () => {
      await createPost(alice, { content: 'public alice' });
      await updateProfile(bob, { profileVisibility: 'private' });
      await createPost(bob, { content: 'private bob' });

      const page = await listExploreFeed(null);
      const contents = page.posts.map((p) => p.content);
      expect(contents).toContain('public alice');
      expect(contents).not.toContain('private bob');
    });

    it('anonymous viewer sees likeCount but isLikedByViewer is false', async () => {
      const post = await createPost(alice, { content: 'hi' });
      await likePost(bob, post.id);

      const page = await listExploreFeed(null);
      expect(page.posts[0]?.likeCount).toBe(1);
      expect(page.posts[0]?.isLikedByViewer).toBe(false);
    });

    it('signed-in viewer sees their own likes reflected', async () => {
      const post = await createPost(alice, { content: 'hi' });
      await likePost(bob, post.id);

      const page = await listExploreFeed(bob);
      expect(page.posts[0]?.likeCount).toBe(1);
      expect(page.posts[0]?.isLikedByViewer).toBe(true);
    });

    it('cursor pagination works', async () => {
      // Create 3 posts with different timestamps
      const p1 = await createPost(alice, { content: '1' });
      await new Promise((resolve) => setTimeout(resolve, 10));
      const p2 = await createPost(alice, { content: '2' });
      await new Promise((resolve) => setTimeout(resolve, 10));
      const p3 = await createPost(alice, { content: '3' });

      const firstPage = await listExploreFeed(null, { limit: 2 });
      expect(firstPage.posts.map((p) => p.id)).toEqual([p3.id, p2.id]);
      expect(firstPage.nextCursor).toBeTruthy();

      const secondPage = await listExploreFeed(null, { limit: 2, cursor: firstPage.nextCursor });
      expect(secondPage.posts.map((p) => p.id)).toEqual([p1.id]);
      expect(secondPage.nextCursor).toBeNull();
    });
  });
});
