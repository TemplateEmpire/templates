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
  updatePost,
  deletePost,
  getPost,
  listUserPosts,
} from '@/services/post.service';
import { ForbiddenError, NotFoundError } from '@/lib/errors';

describe('post CRUD + visibility composition', () => {
  let alice: string;
  let bob: string;
  let carol: string;

  beforeEach(async () => {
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

  describe('createPost', () => {
    it('creates a public post by default', async () => {
      const post = await createPost(alice, { content: 'Hello world' });
      expect(post.authorId).toBe(alice);
      expect(post.content).toBe('Hello world');
      expect(post.visibility).toBe('public');
      expect(post.id).toBeTruthy();
      expect(post.likeCount).toBe(0);
      expect(post.isLikedByViewer).toBe(false);
      expect(post.isBookmarkedByViewer).toBe(false);
      expect(post.hashtags).toEqual([]);
    });

    it('honours explicit followers-only visibility', async () => {
      const post = await createPost(alice, { content: 'for my followers', visibility: 'followers' });
      expect(post.visibility).toBe('followers');
    });
  });

  describe('updatePost', () => {
    it('updates own content', async () => {
      const post = await createPost(alice, { content: 'original' });
      const updated = await updatePost(alice, post.id, { content: 'edited' });
      expect(updated.content).toBe('edited');
      expect(updated.id).toBe(post.id);
    });

    it('updates own visibility', async () => {
      const post = await createPost(alice, { content: 'x' });
      const updated = await updatePost(alice, post.id, { visibility: 'followers' });
      expect(updated.visibility).toBe('followers');
    });

    it('rejects non-author with 403', async () => {
      const post = await createPost(alice, { content: 'x' });
      await expect(updatePost(bob, post.id, { content: 'hacked' })).rejects.toBeInstanceOf(ForbiddenError);
    });

    it('throws NotFound for a soft-deleted post', async () => {
      const post = await createPost(alice, { content: 'x' });
      await deletePost(alice, post.id);
      await expect(updatePost(alice, post.id, { content: 'y' })).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe('deletePost', () => {
    it('soft-deletes the post (row stays, lists exclude it)', async () => {
      const post = await createPost(alice, { content: 'x' });
      await deletePost(alice, post.id);
      await expect(getPost(post.id, alice)).rejects.toBeInstanceOf(NotFoundError);
    });

    it('rejects non-author with 403', async () => {
      const post = await createPost(alice, { content: 'x' });
      await expect(deletePost(bob, post.id)).rejects.toBeInstanceOf(ForbiddenError);
    });
  });

  describe('getPost — visibility matrix', () => {
    it('anonymous viewer can see a public post by a public author', async () => {
      const post = await createPost(alice, { content: 'hi' });
      const fetched = await getPost(post.id, null);
      expect(fetched.id).toBe(post.id);
    });

    it('anonymous viewer gets 404 for a followers-only post', async () => {
      const post = await createPost(alice, { content: 'hi', visibility: 'followers' });
      await expect(getPost(post.id, null)).rejects.toBeInstanceOf(NotFoundError);
    });

    it('non-follower signed-in user gets 404 for a followers-only post', async () => {
      const post = await createPost(alice, { content: 'hi', visibility: 'followers' });
      await expect(getPost(post.id, bob)).rejects.toBeInstanceOf(NotFoundError);
    });

    it('confirmed follower CAN see a followers-only post', async () => {
      await follow(bob, alice);
      const post = await createPost(alice, { content: 'hi', visibility: 'followers' });
      const fetched = await getPost(post.id, bob);
      expect(fetched.id).toBe(post.id);
    });

    it('owner always sees their own followers-only post', async () => {
      const post = await createPost(alice, { content: 'hi', visibility: 'followers' });
      const fetched = await getPost(post.id, alice);
      expect(fetched.id).toBe(post.id);
    });

    it('private author + non-follower viewer: even public posts are 404', async () => {
      await updateProfile(alice, { profileVisibility: 'private' });
      const post = await createPost(alice, { content: 'hi' });
      await expect(getPost(post.id, bob)).rejects.toBeInstanceOf(NotFoundError);
    });

    it('private author + follower viewer: public posts are visible', async () => {
      await follow(carol, alice);
      await updateProfile(alice, { profileVisibility: 'private' });
      const post = await createPost(alice, { content: 'hi' });
      const fetched = await getPost(post.id, carol);
      expect(fetched.id).toBe(post.id);
    });
  });

  describe('listUserPosts', () => {
    it('returns public posts only to non-followers of a public author', async () => {
      await createPost(alice, { content: 'public one' });
      await createPost(alice, { content: 'for close friends', visibility: 'followers' });

      const pageForStranger = await listUserPosts(alice, bob);
      expect(pageForStranger.posts).toHaveLength(1);
      expect(pageForStranger.posts[0]?.content).toBe('public one');
    });

    it('returns all non-deleted posts to followers', async () => {
      await follow(bob, alice);
      await createPost(alice, { content: 'public one' });
      await createPost(alice, { content: 'for close friends', visibility: 'followers' });

      const pageForFollower = await listUserPosts(alice, bob);
      expect(pageForFollower.posts).toHaveLength(2);
    });

    it('owner sees all their own posts', async () => {
      await createPost(alice, { content: 'a' });
      await createPost(alice, { content: 'b', visibility: 'followers' });

      const page = await listUserPosts(alice, alice);
      expect(page.posts).toHaveLength(2);
    });

    it('private author + non-follower: throws NotFound (404 parity with /profile)', async () => {
      await updateProfile(alice, { profileVisibility: 'private' });
      await createPost(alice, { content: 'x' });
      await expect(listUserPosts(alice, bob)).rejects.toBeInstanceOf(NotFoundError);
    });

    it('deleted posts are excluded from list', async () => {
      const keep = await createPost(alice, { content: 'keep' });
      const kill = await createPost(alice, { content: 'kill' });
      await deletePost(alice, kill.id);

      const page = await listUserPosts(alice, alice);
      expect(page.posts.map((p) => p.id)).toEqual([keep.id]);
    });

    it('orders posts newest-first', async () => {
      const first = await createPost(alice, { content: 'first' });
      await new Promise((resolve) => setTimeout(resolve, 10));
      const second = await createPost(alice, { content: 'second' });

      const page = await listUserPosts(alice, alice);
      expect(page.posts[0]?.id).toBe(second.id);
      expect(page.posts[1]?.id).toBe(first.id);
    });
  });
});
