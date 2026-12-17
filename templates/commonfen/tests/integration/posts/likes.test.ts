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
import { createPost, getPost, listUserPosts } from '@/services/post.service';
import { likePost, unlikePost } from '@/services/like.service';
import { NotFoundError } from '@/lib/errors';

describe('post likes', () => {
  let alice: string;
  let bob: string;
  let carol: string;

  beforeEach(async () => {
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

  it('increments likeCount after a like', async () => {
    const post = await createPost(alice, { content: 'hi' });
    await likePost(bob, post.id);
    const refreshed = await getPost(post.id, bob);
    expect(refreshed.likeCount).toBe(1);
    expect(refreshed.isLikedByViewer).toBe(true);
  });

  it('isLikedByViewer is viewer-specific', async () => {
    const post = await createPost(alice, { content: 'hi' });
    await likePost(bob, post.id);

    const asBob = await getPost(post.id, bob);
    const asCarol = await getPost(post.id, carol);
    const asAnon = await getPost(post.id, null);

    expect(asBob.isLikedByViewer).toBe(true);
    expect(asCarol.isLikedByViewer).toBe(false);
    expect(asAnon.isLikedByViewer).toBe(false);
    // All see the same count
    expect(asBob.likeCount).toBe(1);
    expect(asCarol.likeCount).toBe(1);
    expect(asAnon.likeCount).toBe(1);
  });

  it('like is idempotent', async () => {
    const post = await createPost(alice, { content: 'hi' });
    await likePost(bob, post.id);
    await likePost(bob, post.id);
    const refreshed = await getPost(post.id, bob);
    expect(refreshed.likeCount).toBe(1);
  });

  it('unlike is idempotent and reports whether a row was removed', async () => {
    const post = await createPost(alice, { content: 'hi' });
    const first = await unlikePost(bob, post.id);
    expect(first.unliked).toBe(false);

    await likePost(bob, post.id);
    const second = await unlikePost(bob, post.id);
    expect(second.unliked).toBe(true);

    const refreshed = await getPost(post.id, bob);
    expect(refreshed.likeCount).toBe(0);
    expect(refreshed.isLikedByViewer).toBe(false);
  });

  it('cannot like a post you cannot see (404)', async () => {
    const post = await createPost(alice, { content: 'hi', visibility: 'followers' });
    await expect(likePost(bob, post.id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('cannot like a post on a private profile you do not follow (404)', async () => {
    await updateProfile(alice, { profileVisibility: 'private' });
    const post = await createPost(alice, { content: 'hi' });
    await expect(likePost(bob, post.id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('follower can like a followers-only post', async () => {
    await follow(bob, alice);
    const post = await createPost(alice, { content: 'hi', visibility: 'followers' });
    await likePost(bob, post.id);
    const refreshed = await getPost(post.id, bob);
    expect(refreshed.likeCount).toBe(1);
  });

  it('author may like their own post', async () => {
    const post = await createPost(alice, { content: 'hi' });
    await likePost(alice, post.id);
    const refreshed = await getPost(post.id, alice);
    expect(refreshed.likeCount).toBe(1);
    expect(refreshed.isLikedByViewer).toBe(true);
  });

  it('counts multiple distinct likers', async () => {
    const post = await createPost(alice, { content: 'hi' });
    await likePost(bob, post.id);
    await likePost(carol, post.id);
    const refreshed = await getPost(post.id, alice);
    expect(refreshed.likeCount).toBe(2);
  });

  it('listUserPosts returns likeCount per post', async () => {
    const p1 = await createPost(alice, { content: 'a' });
    const p2 = await createPost(alice, { content: 'b' });
    await likePost(bob, p1.id);
    await likePost(carol, p1.id);
    await likePost(bob, p2.id);

    const page = await listUserPosts(alice, bob);
    expect(page.posts).toHaveLength(2);
    const byId = new Map(page.posts.map((p) => [p.id, p]));
    expect(byId.get(p1.id)?.likeCount).toBe(2);
    expect(byId.get(p1.id)?.isLikedByViewer).toBe(true);
    expect(byId.get(p2.id)?.likeCount).toBe(1);
    expect(byId.get(p2.id)?.isLikedByViewer).toBe(true);
  });

  it('cascade delete removes like rows when post is hard-deleted', async () => {
    const { eq } = await import('drizzle-orm');
    const post = await createPost(alice, { content: 'hi' });
    await likePost(bob, post.id);
    await db.delete(schema.posts).where(eq(schema.posts.id, post.id));
    const remaining = await db
      .select()
      .from(schema.postLikes)
      .where(eq(schema.postLikes.postId, post.id));
    expect(remaining).toHaveLength(0);
  });
});
