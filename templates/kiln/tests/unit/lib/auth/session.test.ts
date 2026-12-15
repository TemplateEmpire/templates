// @vitest-environment node
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { eq } from 'drizzle-orm';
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
import { hashToken } from '@/lib/auth/hash';
import {
  createSession,
  refreshSession,
  revokeAllUserSessions,
  revokeSession,
  validateRefreshToken,
} from '@/lib/auth/session';

describe('session helpers', () => {
  beforeEach(async () => {
    await db.delete(schema.sessions);
    await db.delete(schema.users);

    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-1',
      email: 'session@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Session User',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
  });

  it('creates a session row and returns an access/refresh pair', async () => {
    const result = await createSession(
      { id: 'user-1', role: 'user' },
      { userAgent: 'vitest', ipAddress: '127.0.0.1' },
    );
    const [storedSession] = await db.select().from(schema.sessions).limit(1);

    expect(result.accessToken).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();
    expect(storedSession?.userId).toBe('user-1');
    expect(storedSession?.tokenHash).toBe(hashToken(result.refreshToken));
    expect(storedSession?.authenticatedAt).toBeTruthy();
  });

  it('validates refresh tokens for active users', async () => {
    const pair = await createSession({ id: 'user-1', role: 'user' }, {});

    expect(await validateRefreshToken(pair.refreshToken)).toEqual(expect.objectContaining({
      userId: 'user-1',
      role: 'user',
    }));
  });

  it('returns null when the backing user was soft-deleted', async () => {
    const pair = await createSession({ id: 'user-1', role: 'user' }, {});
    await db
      .update(schema.users)
      .set({ deletedAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
      .where(eq(schema.users.id, 'user-1'));

    expect(await validateRefreshToken(pair.refreshToken)).toBeNull();
  });

  it('returns null for expired refresh tokens', async () => {
    await db.insert(schema.sessions).values({
      id: 'expired-session',
      userId: 'user-1',
      tokenHash: hashToken('expired-token'),
      expiresAt: new Date(Date.now() - 60_000).toISOString(),
      createdAt: new Date().toISOString(),
    });

    expect(await validateRefreshToken('expired-token')).toBeNull();
  });

  it('returns null when the refresh token is unknown', async () => {
    expect(await validateRefreshToken('missing-token')).toBeNull();
  });

  it('rotates refresh tokens when a session is refreshed', async () => {
    const pair = await createSession({ id: 'user-1', role: 'user' }, {});
    const [originalSession] = await db.select().from(schema.sessions);
    const refreshed = await refreshSession(pair.refreshToken);
    const sessions = await db.select().from(schema.sessions);

    expect(refreshed.accessToken).toBeTruthy();
    expect(refreshed.refreshToken).not.toBe(pair.refreshToken);
    expect(await validateRefreshToken(pair.refreshToken)).toBeNull();
    expect(await validateRefreshToken(refreshed.refreshToken)).toEqual(expect.objectContaining({
      userId: 'user-1',
      role: 'user',
    }));
    expect(sessions).toHaveLength(1);
    expect(sessions[0]?.authenticatedAt).toBe(originalSession?.authenticatedAt);
  });

  it('rejects refresh rotation when the backing user was soft-deleted', async () => {
    const pair = await createSession({ id: 'user-1', role: 'user' }, {});
    await db
      .update(schema.users)
      .set({ deletedAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
      .where(eq(schema.users.id, 'user-1'));

    await expect(refreshSession(pair.refreshToken)).rejects.toThrow('User not found');
  });

  it('revokes an individual session', async () => {
    await createSession({ id: 'user-1', role: 'user' }, {});
    const [storedSession] = await db.select().from(schema.sessions).limit(1);
    if (!storedSession) {
      throw new Error('Expected a stored session');
    }

    await revokeSession(storedSession.id);
    expect(await db.select().from(schema.sessions)).toHaveLength(0);
  });

  it('revokes every session for a user', async () => {
    await createSession({ id: 'user-1', role: 'user' }, {});
    await createSession({ id: 'user-1', role: 'user' }, {});

    await revokeAllUserSessions('user-1');
    expect(await db.select().from(schema.sessions)).toHaveLength(0);
  });
});
