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
import { listSuggestedUsers } from '@/services/search.service';

describe('suggested users (friends-of-friends)', () => {
  let viewer: string;
  let friend1: string;
  let friend2: string;
  let fof1: string; // followed by friend1 only
  let fof2: string; // followed by friend1 AND friend2 (higher mutual count)
  let stranger: string; // no connection
  let privateUser: string;

  beforeEach(async () => {
    await db.delete(schema.follows);
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);

    const v = await register({ email: 'viewer@example.com', password: 'SecureP@ss123!', name: 'Viewer' });
    const f1 = await register({ email: 'friend1@example.com', password: 'SecureP@ss123!', name: 'Friend1' });
    const f2 = await register({ email: 'friend2@example.com', password: 'SecureP@ss123!', name: 'Friend2' });
    const ff1 = await register({ email: 'fof1@example.com', password: 'SecureP@ss123!', name: 'FoF1' });
    const ff2 = await register({ email: 'fof2@example.com', password: 'SecureP@ss123!', name: 'FoF2' });
    const s = await register({ email: 'stranger@example.com', password: 'SecureP@ss123!', name: 'Stranger' });
    const p = await register({ email: 'priv@example.com', password: 'SecureP@ss123!', name: 'Private' });
    viewer = v.user.id;
    friend1 = f1.user.id;
    friend2 = f2.user.id;
    fof1 = ff1.user.id;
    fof2 = ff2.user.id;
    stranger = s.user.id;
    privateUser = p.user.id;

    // Viewer follows friend1 and friend2.
    await follow(viewer, friend1);
    await follow(viewer, friend2);

    // Friend1 follows fof1 and fof2.
    await follow(friend1, fof1);
    await follow(friend1, fof2);
    // Friend2 follows fof2 only (so fof2 has mutual_count = 2).
    await follow(friend2, fof2);
    // Stranger follows nobody relevant.

    // Mark privateUser as private and have friend1 follow them.
    await updateProfile(privateUser, { profileVisibility: 'private' });
    await follow(friend1, privateUser);

    // Prevent the test-hook suppression and silence unused warnings:
    void stranger;
  });

  it('returns friends-of-friends ranked by mutual count desc', async () => {
    const suggestions = await listSuggestedUsers(viewer);
    // fof2 (mutual=2) must come before fof1 (mutual=1)
    expect(suggestions[0]?.id).toBe(fof2);
    expect(suggestions[0]?.mutualFollowerCount).toBe(2);
    expect(suggestions[1]?.id).toBe(fof1);
    expect(suggestions[1]?.mutualFollowerCount).toBe(1);
  });

  it('excludes the viewer from their own suggestions', async () => {
    // Make the viewer a friend-of-friend of themselves: friend1 follows viewer.
    await follow(friend1, viewer);
    const suggestions = await listSuggestedUsers(viewer);
    expect(suggestions.map((s) => s.id)).not.toContain(viewer);
  });

  it('excludes users the viewer already follows', async () => {
    // Viewer already follows friend1; friend1 should not appear as a suggestion
    // even if someone else also follows friend1.
    await follow(friend2, friend1);
    const suggestions = await listSuggestedUsers(viewer);
    expect(suggestions.map((s) => s.id)).not.toContain(friend1);
  });

  it('excludes private profiles (they are invisible to non-followers)', async () => {
    const suggestions = await listSuggestedUsers(viewer);
    expect(suggestions.map((s) => s.id)).not.toContain(privateUser);
  });

  it('empty when the viewer follows no one', async () => {
    // Register a fresh user with no follows.
    const lonely = await register({
      email: 'lonely@example.com',
      password: 'SecureP@ss123!',
      name: 'Lonely',
    });
    const suggestions = await listSuggestedUsers(lonely.user.id);
    expect(suggestions).toEqual([]);
  });

  it('respects the limit parameter', async () => {
    const suggestions = await listSuggestedUsers(viewer, 1);
    expect(suggestions).toHaveLength(1);
  });

  it('deterministic tiebreak on name asc when mutualFollowerCount ties', async () => {
    // Both friend1 and friend2 follow a new candidate tied with fof1 at count=1.
    const extra = await register({
      email: 'aaa@example.com',
      password: 'SecureP@ss123!',
      name: 'AAA',
    });
    await follow(friend1, extra.user.id);
    // extra.user.id now has mutual=1 (friend1), same as fof1 (mutual=1).
    // Both should appear; extra ('AAA') comes before fof1 ('FoF1') alphabetically.
    const suggestions = await listSuggestedUsers(viewer);
    const byName = suggestions.filter((s) => s.mutualFollowerCount === 1).map((s) => s.name);
    expect(byName[0]).toBe('AAA');
    expect(byName).toContain('FoF1');
  });
});
