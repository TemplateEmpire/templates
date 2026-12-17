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
  getPost,
  listBookmarkedPosts,
} from '@/services/post.service';
import { bookmarkPost, unbookmarkPost } from '@/services/bookmark.service';
import { NotFoundError } from '@/lib/errors';

describe('post bookmarks', () => {
  let alice: string;
  let bob: string;
  let carol: string;

  beforeEach(async () => {
    await db.delete(schema.postBookmarks);
    await db.delete(schema.postLikes);
    await db.delete(schema.comments);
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

  it('bookmarking is reflected in getPost isBookmarkedByViewer', async () => {
    const post = await createPost(alice, { content: 'hi' });
    await bookmarkPost(bob, post.id);
    const asBob = await getPost(post.id, bob);
    const asCarol = await getPost(post.id, carol);
    expect(asBob.isBookmarkedByViewer).toBe(true);
    expect(asCarol.isBookmarkedByViewer).toBe(false);
  });

  it('bookmark is idempotent', async () => {
    const post = await createPost(alice, { content: 'hi' });
    await bookmarkPost(bob, post.id);
    await bookmarkPost(bob, post.id);
    const page = await listBookmarkedPosts(bob);
    expect(page.posts).toHaveLength(1);
  });

  it('unbookmark is idempotent and reports whether a row was removed', async () => {
    const post = await createPost(alice, { content: 'hi' });
    const first = await unbookmarkPost(bob, post.id);
    expect(first.unbookmarked).toBe(false);

    await bookmarkPost(bob, post.id);
    const second = await unbookmarkPost(bob, post.id);
    expect(second.unbookmarked).toBe(true);
  });

  it('cannot bookmark an invisible post (404)', async () => {
    const post = await createPost(alice, { content: 'hi', visibility: 'followers' });
    await expect(bookmarkPost(bob, post.id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('listBookmarkedPosts returns bookmarked posts newest-bookmarked first', async () => {
    const p1 = await createPost(alice, { content: 'one' });
    const p2 = await createPost(alice, { content: 'two' });
    await bookmarkPost(bob, p1.id);
    await new Promise((resolve) => setTimeout(resolve, 10));
    await bookmarkPost(bob, p2.id);

    const page = await listBookmarkedPosts(bob);
    expect(page.posts.map((p) => p.id)).toEqual([p2.id, p1.id]);
  });

  it('listBookmarkedPosts filters out posts the viewer can no longer see', async () => {
    // Bob bookmarks a public post by Alice, then Alice turns her profile private.
    const post = await createPost(alice, { content: 'hi' });
    await bookmarkPost(bob, post.id);
    await updateProfile(alice, { profileVisibility: 'private' });

    const page = await listBookmarkedPosts(bob);
    expect(page.posts).toHaveLength(0);
  });

  it('listBookmarkedPosts keeps followers-only post if viewer follows', async () => {
    await follow(bob, alice);
    const post = await createPost(alice, { content: 'hi', visibility: 'followers' });
    await bookmarkPost(bob, post.id);

    const page = await listBookmarkedPosts(bob);
    expect(page.posts).toHaveLength(1);
    expect(page.posts[0]?.id).toBe(post.id);
  });

  it('soft-deleted post is excluded from the bookmark list', async () => {
    const { eq } = await import('drizzle-orm');
    const post = await createPost(alice, { content: 'hi' });
    await bookmarkPost(bob, post.id);
    await db.update(schema.posts).set({ deletedAt: new Date().toISOString() })
      .where(eq(schema.posts.id, post.id));

    const page = await listBookmarkedPosts(bob);
    expect(page.posts).toHaveLength(0);
  });

  it('cascade-deletes bookmark rows when post is hard-deleted', async () => {
    const { eq } = await import('drizzle-orm');
    const post = await createPost(alice, { content: 'hi' });
    await bookmarkPost(bob, post.id);
    await db.delete(schema.posts).where(eq(schema.posts.id, post.id));
    const remaining = await db
      .select()
      .from(schema.postBookmarks)
      .where(eq(schema.postBookmarks.postId, post.id));
    expect(remaining).toHaveLength(0);
  });
});
