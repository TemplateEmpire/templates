// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const schemaMod = await import('@/lib/db/schema');

  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, { migrationsFolder: './src/lib/db/migrations' });

  return { db: testDb };
});

import { db } from '@/lib/db';

async function loadSessionModule(expiry: string) {
  vi.resetModules();
  process.env.JWT_REFRESH_TOKEN_EXPIRY = expiry;
  return import('@/lib/auth/session');
}

describe('session helpers additional coverage', () => {
  const originalEnv = { ...process.env };

  beforeEach(async () => {
    await db.delete(schema.sessions);
    await db.delete(schema.users);
    process.env = {
      ...originalEnv,
      JWT_SECRET: 'test-secret-that-is-at-least-32-characters-long!!',
    };

    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-ttl',
      email: 'ttl@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'TTL User',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it.each([
    { expiry: '2h', minMs: 2 * 60 * 60 * 1000 - 5_000 },
    { expiry: '30m', minMs: 30 * 60 * 1000 - 5_000 },
    { expiry: '45s', minMs: 45 * 1000 - 5_000 },
  ])('supports $expiry refresh token expiries', async ({ expiry, minMs }) => {
    const before = Date.now();
    const { createSession } = await loadSessionModule(expiry);

    await createSession({ id: 'user-ttl', role: 'user', emailVerified: true }, {});

    const [storedSession] = await db.select().from(schema.sessions).limit(1);
    const ttlMs = new Date(storedSession!.expiresAt).getTime() - before;

    expect(ttlMs).toBeGreaterThanOrEqual(minMs);
  });

  it('returns null when the session exists but the backing user was deleted', async () => {
    const { validateRefreshToken } = await loadSessionModule('7d');
    const selectSpy = vi.spyOn(db, 'select');
    selectSpy
      .mockReturnValueOnce({
        from: () => ({
          where: () => ({
            limit: () => Promise.resolve([{
              id: 'orphan-session',
              userId: 'deleted-user',
              expiresAt: new Date(Date.now() + 60_000).toISOString(),
            }]),
          }),
        }),
      } as unknown as ReturnType<typeof db.select>)
      .mockReturnValueOnce({
        from: () => ({
          where: () => ({
            limit: () => Promise.resolve([]),
          }),
        }),
      } as unknown as ReturnType<typeof db.select>);

    expect(await validateRefreshToken('missing-user-token')).toBeNull();

    selectSpy.mockRestore();
  });

  it('throws when refreshing a token for a deleted user', async () => {
    const { refreshSession } = await loadSessionModule('7d');
    const selectSpy = vi.spyOn(db, 'select');
    selectSpy
      .mockReturnValueOnce({
        from: () => ({
          where: () => ({
            limit: () => Promise.resolve([{
              id: 'refresh-orphan-session',
              userId: 'deleted-user-refresh',
              userAgent: null,
              ipAddress: null,
              expiresAt: new Date(Date.now() + 60_000).toISOString(),
            }]),
          }),
        }),
      } as unknown as ReturnType<typeof db.select>)
      .mockReturnValueOnce({
        from: () => ({
          where: () => ({
            limit: () => Promise.resolve([]),
          }),
        }),
      } as unknown as ReturnType<typeof db.select>);

    await expect(refreshSession('refresh-orphan-token')).rejects.toThrow('User not found');

    selectSpy.mockRestore();
  });

  it('throws when a session is consumed during token rotation', async () => {
    const { createSession, refreshSession } = await loadSessionModule('7d');
    const pair = await createSession({ id: 'user-ttl', role: 'user', emailVerified: true }, {});

    const transactionSpy = vi.spyOn(db, 'transaction').mockImplementation(((callback: (tx: {
      delete: () => { where: () => { returning: () => Promise<Array<{ id: string }>> } };
      insert: () => { values: () => Promise<void> };
    }) => unknown) => callback({
      delete: () => ({
        where: () => ({
          returning: () => Promise.resolve([]),
        }),
      }),
      insert: () => ({
        values: () => Promise.resolve(),
      }),
    })) as unknown as typeof db.transaction);

    await expect(refreshSession(pair.refreshToken)).rejects.toThrow('Session already consumed');

    transactionSpy.mockRestore();
  });
});
