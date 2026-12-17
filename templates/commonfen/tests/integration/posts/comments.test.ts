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
import { createPost } from '@/services/post.service';
import {
  createComment,
  updateComment,
  deleteComment,
  listCommentsForPost,
} from '@/services/comment.service';
import { AppError, ForbiddenError, NotFoundError } from '@/lib/errors';

describe('threaded comments', () => {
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

  describe('createComment', () => {
    it('creates a top-level comment', async () => {
      const post = await createPost(alice, { content: 'hi' });
      const comment = await createComment(bob, post.id, { content: 'nice post' });
      expect(comment.authorId).toBe(bob);
      expect(comment.postId).toBe(post.id);
      expect(comment.parentId).toBeNull();
      expect(comment.content).toBe('nice post');
      expect(comment.deleted).toBe(false);
    });

    it('creates a reply to an existing comment', async () => {
      const post = await createPost(alice, { content: 'hi' });
      const top = await createComment(bob, post.id, { content: 'parent' });
      const reply = await createComment(carol, post.id, { content: 'reply', parentId: top.id });
      expect(reply.parentId).toBe(top.id);
    });

    it('rejects a reply whose parent is on a different post (422)', async () => {
      const postA = await createPost(alice, { content: 'A' });
      const postB = await createPost(alice, { content: 'B' });
      const parentOnA = await createComment(bob, postA.id, { content: 'on A' });
      await expect(
        createComment(carol, postB.id, { content: 'stray', parentId: parentOnA.id }),
      ).rejects.toBeInstanceOf(AppError);
    });

    it('rejects a comment on a post the viewer cannot see (404)', async () => {
      const post = await createPost(alice, { content: 'hi', visibility: 'followers' });
      await expect(createComment(bob, post.id, { content: 'x' })).rejects.toBeInstanceOf(
        NotFoundError,
      );
    });

    it('rejects a comment on a private profile the viewer does not follow (404)', async () => {
      await updateProfile(alice, { profileVisibility: 'private' });
      const post = await createPost(alice, { content: 'hi' });
      await expect(createComment(bob, post.id, { content: 'x' })).rejects.toBeInstanceOf(
        NotFoundError,
      );
    });

    it('follower CAN comment on a followers-only post', async () => {
      await follow(bob, alice);
      const post = await createPost(alice, { content: 'hi', visibility: 'followers' });
      const comment = await createComment(bob, post.id, { content: 'x' });
      expect(comment.id).toBeTruthy();
    });
  });

  describe('updateComment', () => {
    it('edits own comment', async () => {
      const post = await createPost(alice, { content: 'hi' });
      const comment = await createComment(bob, post.id, { content: 'original' });
      const updated = await updateComment(bob, comment.id, { content: 'edited' });
      expect(updated.content).toBe('edited');
    });

    it('rejects non-author with 403', async () => {
      const post = await createPost(alice, { content: 'hi' });
      const comment = await createComment(bob, post.id, { content: 'x' });
      await expect(
        updateComment(carol, comment.id, { content: 'hacked' }),
      ).rejects.toBeInstanceOf(ForbiddenError);
    });

    it('throws NotFound on a soft-deleted comment', async () => {
      const post = await createPost(alice, { content: 'hi' });
      const comment = await createComment(bob, post.id, { content: 'x' });
      await deleteComment(bob, comment.id);
      await expect(updateComment(bob, comment.id, { content: 'y' })).rejects.toBeInstanceOf(
        NotFoundError,
      );
    });
  });

  describe('deleteComment + listCommentsForPost', () => {
    it('soft-deleted comment appears with deleted=true and content=null', async () => {
      const post = await createPost(alice, { content: 'hi' });
      const top = await createComment(bob, post.id, { content: 'parent' });
      await createComment(carol, post.id, { content: 'reply', parentId: top.id });

      await deleteComment(bob, top.id);

      const page = await listCommentsForPost(post.id, alice);
      expect(page.comments).toHaveLength(2);
      const deletedTop = page.comments.find((c) => c.id === top.id);
      expect(deletedTop?.deleted).toBe(true);
      expect(deletedTop?.content).toBeNull();
      // Reply still present
      const replyRow = page.comments.find((c) => c.parentId === top.id);
      expect(replyRow).toBeTruthy();
      expect(replyRow?.deleted).toBe(false);
    });

    it('orders oldest-first (thread-safe)', async () => {
      const post = await createPost(alice, { content: 'hi' });
      const first = await createComment(bob, post.id, { content: '1' });
      await new Promise((resolve) => setTimeout(resolve, 10));
      const second = await createComment(carol, post.id, { content: '2' });

      const page = await listCommentsForPost(post.id, alice);
      expect(page.comments[0]?.id).toBe(first.id);
      expect(page.comments[1]?.id).toBe(second.id);
    });

    it('returns 404 when post is invisible to viewer', async () => {
      await updateProfile(alice, { profileVisibility: 'private' });
      const post = await createPost(alice, { content: 'hi' });
      await createComment(alice, post.id, { content: 'own' });
      await expect(listCommentsForPost(post.id, bob)).rejects.toBeInstanceOf(NotFoundError);
    });

    it('cascade-deletes comments when post is hard-deleted', async () => {
      const { eq } = await import('drizzle-orm');
      const post = await createPost(alice, { content: 'hi' });
      await createComment(bob, post.id, { content: 'x' });
      await db.delete(schema.posts).where(eq(schema.posts.id, post.id));
      const remaining = await db
        .select()
        .from(schema.comments)
        .where(eq(schema.comments.postId, post.id));
      expect(remaining).toHaveLength(0);
    });
  });
});
