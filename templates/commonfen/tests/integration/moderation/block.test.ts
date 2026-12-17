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
import { blockUser, unblockUser, isBlocked, listBlocks } from '@/services/block.service';
import { follow, isFollowing } from '@/services/follow.service';
import { createPost } from '@/services/post.service';
import { listExploreFeed, listHomeFeed } from '@/services/post.service';

describe('block', () => {
  let userId1: string;
  let userId2: string;

  beforeEach(async () => {
    await db.delete(schema.blockedUsers);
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

    const u1 = await register({ email: 'user1@example.com', password: 'SecureP@ss123!', name: 'User1' });
    const u2 = await register({ email: 'user2@example.com', password: 'SecureP@ss123!', name: 'User2' });
    userId1 = u1.user.id;
    userId2 = u2.user.id;
  });

  it('blockUser sets isBlocked to true', async () => {
    expect(await isBlocked(userId1, userId2)).toBe(false);
    await blockUser(userId1, userId2);
    expect(await isBlocked(userId1, userId2)).toBe(true);
  });

  it('isBlocked is bidirectional (blocked user cannot see blocker either)', async () => {
    await blockUser(userId1, userId2);
    expect(await isBlocked(userId2, userId1)).toBe(true);
  });

  it('blockUser is idempotent (no error on double block)', async () => {
    await blockUser(userId1, userId2);
    await expect(blockUser(userId1, userId2)).resolves.toBeUndefined();
    expect(await isBlocked(userId1, userId2)).toBe(true);
  });

  it('unblockUser clears the block', async () => {
    await blockUser(userId1, userId2);
    await unblockUser(userId1, userId2);
    expect(await isBlocked(userId1, userId2)).toBe(false);
  });

  it('unblockUser is idempotent', async () => {
    await expect(unblockUser(userId1, userId2)).resolves.toBeUndefined();
  });

  it('cannot block yourself', async () => {
    await expect(blockUser(userId1, userId1)).rejects.toThrow('Cannot block yourself');
  });

  it('blockUser removes follow relations in both directions', async () => {
    await follow(userId1, userId2);
    await follow(userId2, userId1);
    expect(await isFollowing(userId1, userId2)).toBe(true);
    expect(await isFollowing(userId2, userId1)).toBe(true);

    await blockUser(userId1, userId2);
    expect(await isFollowing(userId1, userId2)).toBe(false);
    expect(await isFollowing(userId2, userId1)).toBe(false);
  });

  it('cannot follow a user after blocking them', async () => {
    await blockUser(userId1, userId2);
    await expect(follow(userId1, userId2)).rejects.toThrow();
  });

  it('cannot follow a user who has blocked you', async () => {
    await blockUser(userId2, userId1);
    await expect(follow(userId1, userId2)).rejects.toThrow();
  });

  describe('feed integration', () => {
    it('explore feed excludes posts from blocked users', async () => {
      const post = await createPost(userId2, { content: 'From blocked user' });
      await blockUser(userId1, userId2);
      const page = await listExploreFeed(userId1);
      expect(page.posts.map((p) => p.id)).not.toContain(post.id);
    });

    it('explore feed excludes posts from users who blocked the viewer', async () => {
      const post = await createPost(userId2, { content: 'Blocker post' });
      await blockUser(userId2, userId1);
      const page = await listExploreFeed(userId1);
      expect(page.posts.map((p) => p.id)).not.toContain(post.id);
    });

    it('home feed excludes posts from blocked users', async () => {
      await follow(userId1, userId2);
      const post = await createPost(userId2, { content: 'Feed post' });
      await blockUser(userId1, userId2);
      const page = await listHomeFeed(userId1);
      expect(page.posts.map((p) => p.id)).not.toContain(post.id);
    });
  });

  describe('listBlocks', () => {
    it('returns users the viewer has blocked', async () => {
      await blockUser(userId1, userId2);
      const page = await listBlocks(userId1);
      expect(page.blocked).toHaveLength(1);
      expect(page.blocked[0]?.id).toBe(userId2);
    });

    it('returns empty when no one is blocked', async () => {
      const page = await listBlocks(userId1);
      expect(page.blocked).toHaveLength(0);
      expect(page.nextCursor).toBeNull();
    });
  });
});
