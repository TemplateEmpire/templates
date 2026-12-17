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
import { searchUsers } from '@/services/search.service';

describe('user search', () => {
  let alice: string;
  let aliceCooper: string;
  let bob: string;
  let privateDan: string;

  beforeEach(async () => {
    await db.delete(schema.follows);
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);

    const a = await register({ email: 'alice@example.com', password: 'SecureP@ss123!', name: 'Alice Anderson' });
    const ac = await register({ email: 'alice.cooper@example.com', password: 'SecureP@ss123!', name: 'Alice Cooper' });
    const b = await register({ email: 'bob@example.com', password: 'SecureP@ss123!', name: 'Bob Brown' });
    const d = await register({ email: 'dan@example.com', password: 'SecureP@ss123!', name: 'Dan Daniels' });
    alice = a.user.id;
    aliceCooper = ac.user.id;
    bob = b.user.id;
    privateDan = d.user.id;

    await updateProfile(privateDan, { profileVisibility: 'private' });
  });

  it('matches case-insensitively by substring', async () => {
    const page = await searchUsers(bob, 'alice');
    const names = page.users.map((u) => u.name).sort();
    expect(names).toEqual(['Alice Anderson', 'Alice Cooper']);
  });

  it('excludes the searcher from their own results', async () => {
    const page = await searchUsers(alice, 'alice');
    expect(page.users.map((u) => u.id)).not.toContain(alice);
  });

  it('empty query returns no results without running a query', async () => {
    const page = await searchUsers(bob, '   ');
    expect(page.users).toEqual([]);
    expect(page.nextCursor).toBeNull();
  });

  it('excludes private users the searcher does not follow', async () => {
    const page = await searchUsers(bob, 'Dan');
    expect(page.users).toHaveLength(0);
  });

  it('includes private users the searcher DOES follow', async () => {
    await follow(bob, privateDan);
    const page = await searchUsers(bob, 'Dan');
    expect(page.users).toHaveLength(1);
    expect(page.users[0]?.id).toBe(privateDan);
    expect(page.users[0]?.isFollowedByViewer).toBe(true);
  });

  it('isFollowedByViewer flag reflects follow status', async () => {
    await follow(bob, aliceCooper);
    const page = await searchUsers(bob, 'Alice');
    const cooper = page.users.find((u) => u.id === aliceCooper);
    const anderson = page.users.find((u) => u.id === alice);
    expect(cooper?.isFollowedByViewer).toBe(true);
    expect(anderson?.isFollowedByViewer).toBe(false);
  });

  it('orders by (name, id) ascending with stable keyset pagination', async () => {
    const first = await searchUsers(bob, 'a', { limit: 1 });
    expect(first.users).toHaveLength(1);
    expect(first.users[0]?.name).toBe('Alice Anderson');
    expect(first.nextCursor).toBeTruthy();

    const second = await searchUsers(bob, 'a', { limit: 1, cursor: first.nextCursor });
    expect(second.users).toHaveLength(1);
    expect(second.users[0]?.name).toBe('Alice Cooper');
  });

  it('ILIKE wildcards in the query are escaped', async () => {
    // No user has a literal '%' or '_' in their name, so these should match nothing.
    const percent = await searchUsers(bob, '%');
    const underscore = await searchUsers(bob, '_');
    expect(percent.users).toHaveLength(0);
    expect(underscore.users).toHaveLength(0);
  });

  it('malformed cursor is ignored (treated as no cursor)', async () => {
    const page = await searchUsers(bob, 'alice', { cursor: 'this-has-no-separator' });
    expect(page.users.length).toBeGreaterThan(0);
  });
});
