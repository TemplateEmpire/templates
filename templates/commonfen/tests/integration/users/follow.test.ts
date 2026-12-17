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
import {
  follow,
  unfollow,
  isFollowing,
  getFollowCounts,
  listFollowers,
  listFollowing,
} from '@/services/follow.service';
import { getPublicProfile, updateProfile } from '@/services/user.service';
import { AppError, NotFoundError } from '@/lib/errors';

describe('follow relation', () => {
  let alice: string;
  let bob: string;
  let carol: string;

  beforeEach(async () => {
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

  describe('follow()', () => {
    it('creates a follow edge', async () => {
      const result = await follow(alice, bob);
      expect(result.followed).toBe(true);
      expect(await isFollowing(alice, bob)).toBe(true);
      expect(await isFollowing(bob, alice)).toBe(false);
    });

    it('is idempotent — repeat follows are no-ops', async () => {
      await follow(alice, bob);
      await follow(alice, bob);
      const counts = await getFollowCounts(bob);
      expect(counts.followers).toBe(1);
    });

    it('rejects self-follow with 422', async () => {
      await expect(follow(alice, alice)).rejects.toBeInstanceOf(AppError);
      await expect(follow(alice, alice)).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
        statusCode: 422,
      });
    });

    it('throws NotFound for a non-existent target', async () => {
      await expect(
        follow(alice, '00000000-0000-0000-0000-000000000000'),
      ).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe('unfollow()', () => {
    it('removes an existing edge', async () => {
      await follow(alice, bob);
      const result = await unfollow(alice, bob);
      expect(result.unfollowed).toBe(true);
      expect(await isFollowing(alice, bob)).toBe(false);
    });

    it('is idempotent when edge is absent', async () => {
      const result = await unfollow(alice, bob);
      expect(result.unfollowed).toBe(false);
    });

    it('self-unfollow is a no-op', async () => {
      const result = await unfollow(alice, alice);
      expect(result.unfollowed).toBe(false);
    });
  });

  describe('getFollowCounts()', () => {
    it('returns zero for a user with no graph edges', async () => {
      const counts = await getFollowCounts(alice);
      expect(counts).toEqual({ followers: 0, following: 0 });
    });

    it('separates followers and following', async () => {
      await follow(alice, bob);
      await follow(carol, bob);
      await follow(bob, alice);

      const bobCounts = await getFollowCounts(bob);
      expect(bobCounts).toEqual({ followers: 2, following: 1 });

      const aliceCounts = await getFollowCounts(alice);
      expect(aliceCounts).toEqual({ followers: 1, following: 1 });
    });
  });

  describe('listFollowers / listFollowing', () => {
    it('lists followers with name + avatar + joinedAt', async () => {
      await follow(alice, bob);
      await follow(carol, bob);

      const page = await listFollowers(bob);
      expect(page.users).toHaveLength(2);
      expect(page.users.map((u) => u.name).sort()).toEqual(['Alice', 'Carol']);
      expect(page.nextCursor).toBeNull();
    });

    it('lists following with most-recent follow first', async () => {
      await follow(alice, bob);
      await new Promise((resolve) => setTimeout(resolve, 10));
      await follow(alice, carol);

      const page = await listFollowing(alice);
      expect(page.users).toHaveLength(2);
      const [first, second] = page.users;
      expect(first?.name).toBe('Carol');
      expect(second?.name).toBe('Bob');
    });

    it('throws NotFound for a missing target user', async () => {
      await expect(
        listFollowers('00000000-0000-0000-0000-000000000000'),
      ).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe('private profile + follower carve-out', () => {
    it('owner sees their own private profile', async () => {
      await updateProfile(bob, { profileVisibility: 'private' });
      const profile = await getPublicProfile(bob, bob);
      expect(profile.id).toBe(bob);
    });

    it('non-follower cannot see a private profile (404)', async () => {
      await updateProfile(bob, { profileVisibility: 'private' });
      await expect(getPublicProfile(bob, alice)).rejects.toBeInstanceOf(NotFoundError);
    });

    it('confirmed follower CAN see a private profile', async () => {
      await follow(alice, bob);
      await updateProfile(bob, { profileVisibility: 'private' });
      const profile = await getPublicProfile(bob, alice);
      expect(profile.id).toBe(bob);
      expect(profile.isFollowedByViewer).toBe(true);
    });

    it('follower counts appear on public profile view', async () => {
      await follow(alice, bob);
      await follow(carol, bob);
      const profile = await getPublicProfile(bob, null);
      expect(profile.followerCount).toBe(2);
      expect(profile.followingCount).toBe(0);
    });

    it('isFollowedByViewer flips correctly on follow/unfollow', async () => {
      const before = await getPublicProfile(bob, alice);
      expect(before.isFollowedByViewer).toBe(false);

      await follow(alice, bob);
      const after = await getPublicProfile(bob, alice);
      expect(after.isFollowedByViewer).toBe(true);

      await unfollow(alice, bob);
      const final = await getPublicProfile(bob, alice);
      expect(final.isFollowedByViewer).toBe(false);
    });
  });
});
