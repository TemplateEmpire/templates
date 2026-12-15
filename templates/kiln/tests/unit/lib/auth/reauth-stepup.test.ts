// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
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

const verifyPasswordMock = vi.hoisted(() => vi.fn());
vi.mock('@/lib/auth/hash', () => ({
  verifyPassword: verifyPasswordMock,
}));

const checkRateLimitMock = vi.hoisted(() => vi.fn());
const resetRateLimitMock = vi.hoisted(() => vi.fn());
vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: checkRateLimitMock,
  resetRateLimit: resetRateLimitMock,
  RATE_LIMITS: { reauth: { limit: 5, windowMs: 15 * 60 * 1000 } },
}));

vi.mock('@/lib/rate-limit-keys', () => ({
  hashRateLimitUserId: (userId: string) => `hashed-${userId}`,
}));

import { db } from '@/lib/db';
import { assertReauthenticated } from '@/lib/auth/reauth';

const MESSAGES = {
  passwordRequiredMessage: 'Current password is required to disconnect a provider.',
  freshSessionMessage: 'Sign in again before disconnecting a provider.',
};

async function seedUser(opts: {
  id: string;
  passwordHash: string | null;
  deletedAt?: string | null;
}): Promise<void> {
  const now = new Date().toISOString();
  await db.insert(schema.users).values({
    id: opts.id,
    email: `${opts.id}@example.com`,
    emailVerified: true,
    passwordHash: opts.passwordHash,
    name: 'Reauth User',
    role: 'user',
    createdAt: now,
    updatedAt: now,
    deletedAt: opts.deletedAt ?? null,
  });
}

async function seedSession(opts: {
  id: string;
  userId: string;
  authenticatedAt: string;
}): Promise<void> {
  await db.insert(schema.sessions).values({
    id: opts.id,
    userId: opts.userId,
    tokenHash: `tok-${opts.id}`,
    expiresAt: new Date(Date.now() + 60_000).toISOString(),
    authenticatedAt: opts.authenticatedAt,
    createdAt: opts.authenticatedAt,
  });
}

describe('assertReauthenticated: step-up for sensitive mutations (unlink, deletion)', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await db.delete(schema.sessions);
    await db.delete(schema.users);
    checkRateLimitMock.mockResolvedValue({ allowed: true, remaining: 5, resetMs: 60_000 });
    resetRateLimitMock.mockResolvedValue(undefined);
  });

  it('throws NOT_FOUND when the account does not exist', async () => {
    await expect(
      assertReauthenticated({ userId: 'ghost', password: 'x', ...MESSAGES }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND', statusCode: 404 });
  });

  it('throws NOT_FOUND when the account is soft-deleted', async () => {
    await seedUser({ id: 'gone', passwordHash: 'hash', deletedAt: new Date().toISOString() });

    await expect(
      assertReauthenticated({ userId: 'gone', password: 'x', ...MESSAGES }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND', statusCode: 404 });
  });

  describe('password-backed account', () => {
    it('requires a password when none is supplied', async () => {
      await seedUser({ id: 'pw', passwordHash: 'hash' });

      await expect(
        assertReauthenticated({ userId: 'pw', ...MESSAGES }),
      ).rejects.toMatchObject({ code: 'REAUTH_REQUIRED', statusCode: 403 });
      expect(verifyPasswordMock).not.toHaveBeenCalled();
    });

    it('rejects an incorrect password', async () => {
      await seedUser({ id: 'pw', passwordHash: 'hash' });
      verifyPasswordMock.mockResolvedValue(false);

      await expect(
        assertReauthenticated({ userId: 'pw', password: 'wrong', ...MESSAGES }),
      ).rejects.toMatchObject({ code: 'INVALID_PASSWORD', statusCode: 401 });
    });

    it('resolves with the correct password and verifies against the stored hash', async () => {
      await seedUser({ id: 'pw', passwordHash: 'stored-hash' });
      verifyPasswordMock.mockResolvedValue(true);

      await expect(
        assertReauthenticated({ userId: 'pw', password: 'right', ...MESSAGES }),
      ).resolves.toBeUndefined();
      expect(verifyPasswordMock).toHaveBeenCalledWith('right', 'stored-hash');
    });
  });

  describe('passwordless (OAuth-only) account', () => {
    it('rejects when there is no sessionId to prove a recent interactive login', async () => {
      await seedUser({ id: 'oauth', passwordHash: null });

      await expect(
        assertReauthenticated({ userId: 'oauth', ...MESSAGES }),
      ).rejects.toMatchObject({ code: 'REAUTH_REQUIRED', statusCode: 403 });
    });

    it('rejects a session authenticated beyond the reauth window', async () => {
      await seedUser({ id: 'oauth', passwordHash: null });
      await seedSession({
        id: 'sess-stale',
        userId: 'oauth',
        authenticatedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      });

      await expect(
        assertReauthenticated({ userId: 'oauth', sessionId: 'sess-stale', ...MESSAGES }),
      ).rejects.toMatchObject({ code: 'REAUTH_REQUIRED', statusCode: 403 });
    });

    it('resolves with a recent interactive session and never consults the password verifier', async () => {
      await seedUser({ id: 'oauth', passwordHash: null });
      await seedSession({
        id: 'sess-fresh',
        userId: 'oauth',
        authenticatedAt: new Date().toISOString(),
      });

      await expect(
        assertReauthenticated({ userId: 'oauth', sessionId: 'sess-fresh', ...MESSAGES }),
      ).resolves.toBeUndefined();
      expect(verifyPasswordMock).not.toHaveBeenCalled();
    });

    it('does not let a supplied password substitute for a fresh session', async () => {
      await seedUser({ id: 'oauth', passwordHash: null });

      // A passwordless account has no hash to verify against; supplying a password
      // must not bypass the fresh-session requirement.
      await expect(
        assertReauthenticated({ userId: 'oauth', password: 'anything', ...MESSAGES }),
      ).rejects.toMatchObject({ code: 'REAUTH_REQUIRED', statusCode: 403 });
      expect(verifyPasswordMock).not.toHaveBeenCalled();
    });
  });
});
