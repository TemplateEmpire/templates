// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHmac } from 'crypto';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

const mocks = vi.hoisted(() => ({
  createSession: vi.fn(),
  loggerWarn: vi.fn(),
  loggerError: vi.fn(),
  loggerInfo: vi.fn(),
}));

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

vi.mock('@/lib/auth/session', () => ({
  createSession: mocks.createSession,
}));

vi.mock('@/lib/logger', () => ({
  logger: {
    warn: mocks.loggerWarn,
    error: mocks.loggerError,
    info: mocks.loggerInfo,
  },
}));

import { db } from '@/lib/db';

async function loadOAuthModule() {
  vi.resetModules();
  return import('@/lib/auth/oauth');
}

describe('oauth helpers', () => {
  const originalEnv = { ...process.env };

  beforeEach(async () => {
    await db.delete(schema.oauthAccounts);
    await db.delete(schema.sessions);
    await db.delete(schema.users);
    process.env = { ...originalEnv };
    vi.stubEnv('NODE_ENV', 'test');
    process.env.OAUTH_STATE_SECRET = 'oauth-state-secret-that-is-long-enough';

    mocks.createSession.mockReset();
    mocks.createSession.mockResolvedValue({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });
    mocks.loggerWarn.mockReset();
    mocks.loggerError.mockReset();
    mocks.loggerInfo.mockReset();
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it('generates verifiable state tokens with a configured secret', async () => {
    const { generateOAuthState, verifyOAuthState } = await loadOAuthModule();

    const state = generateOAuthState();

    expect(state.split('.')).toHaveLength(3);
    expect(verifyOAuthState(state)).toBe(true);
  });

  it('rejects malformed, incomplete, expired, and length-mismatched state tokens', async () => {
    const { verifyOAuthState } = await loadOAuthModule();
    const secret = process.env.OAUTH_STATE_SECRET!;
    const token = 'state-token';
    const expiredTimestamp = (Date.now() - 11 * 60 * 1000).toString(36);
    const freshTimestamp = Date.now().toString(36);
    const expiredSignature = createHmac('sha256', secret)
      .update(`${token}:${expiredTimestamp}`)
      .digest('hex');
    const freshSignature = createHmac('sha256', secret)
      .update(`${token}:${freshTimestamp}`)
      .digest('hex');

    expect(verifyOAuthState('not-valid')).toBe(false);
    expect(verifyOAuthState(`${token}..${freshSignature}`)).toBe(false);
    expect(verifyOAuthState(`${token}.${expiredTimestamp}.${expiredSignature}`)).toBe(false);
    expect(verifyOAuthState(`${token}.${freshTimestamp}.${freshSignature}0`)).toBe(false);
  });

  it('requires an OAuth secret in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    process.env.DATABASE_URL = 'file:./prod.db';
    process.env.NEXT_PUBLIC_APP_URL = 'https://app.example.com';
    process.env.SMTP_HOST = 'smtp.example.com';
    delete process.env.OAUTH_STATE_SECRET;

    const { generateOAuthState } = await loadOAuthModule();

    expect(() => generateOAuthState()).toThrow('Missing required production env vars');
  });

  it('rejects provider profiles with explicitly unverified emails', async () => {
    const { resolveOAuthAccount } = await loadOAuthModule();

    await expect(
      resolveOAuthAccount({
        provider: 'google',
        providerUserId: 'google-unverified',
        email: 'unverified@example.com',
        emailVerified: false,
        name: 'Unverified User',
      }),
    ).rejects.toMatchObject({ code: 'OAUTH_EMAIL_NOT_PROVIDED' });

    expect(mocks.createSession).not.toHaveBeenCalled();
  });

  it('refuses to auto-link OAuth to a password-based local account (takeover defence)', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-existing',
      email: 'oauth@example.com',
      emailVerified: false,
      passwordHash: 'hash',
      name: 'OAuth User',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });

    const { resolveOAuthAccount } = await loadOAuthModule();

    await expect(
      resolveOAuthAccount({
        provider: 'google',
        providerUserId: 'google-123',
        email: 'oauth@example.com',
        name: 'OAuth User',
        username: 'oauth-user',
        avatarUrl: 'https://example.com/avatar.png',
      }),
    ).rejects.toMatchObject({ code: 'OAUTH_LINK_REQUIRES_LOGIN' });

    // Confirm no OAuth account was actually linked
    const links = await db.select().from(schema.oauthAccounts);
    expect(links).toHaveLength(0);

    expect(mocks.createSession).not.toHaveBeenCalled();
  });

  it('links OAuth to the currently signed-in password account from settings', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-password',
      email: 'password@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Password User',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });

    const { resolveOAuthAccount } = await loadOAuthModule();
    const result = await resolveOAuthAccount(
      {
        provider: 'google',
        providerUserId: 'google-link',
        email: 'password@example.com',
        name: 'Password User',
      },
      { userAgent: 'settings', linkUserId: 'user-password', linkReauthenticated: true },
    );

    const [linkedAccount] = await db
      .select()
      .from(schema.oauthAccounts)
      .where(eq(schema.oauthAccounts.userId, 'user-password'))
      .limit(1);

    expect(linkedAccount?.providerUserId).toBe('google-link');
    expect(result.user.id).toBe('user-password');
    expect(mocks.createSession).toHaveBeenCalledWith(
      { id: 'user-password', role: 'user' },
      { userAgent: 'settings' },
    );
  });

  it('refuses explicit linking when the OAuth account belongs to another user', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values([
      {
        id: 'user-one',
        email: 'one@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'User One',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'user-two',
        email: 'two@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'User Two',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
    ]);
    await db.insert(schema.oauthAccounts).values({
      id: 'oauth-owned',
      userId: 'user-one',
      provider: 'google',
      providerUserId: 'google-owned',
      providerEmail: 'owned@example.com',
      providerUsername: null,
      providerAvatarUrl: null,
      createdAt: now,
      updatedAt: now,
    });

    const { resolveOAuthAccount } = await loadOAuthModule();

    await expect(
      resolveOAuthAccount(
        {
          provider: 'google',
          providerUserId: 'google-owned',
          email: 'owned@example.com',
          name: 'Owned OAuth',
        },
        { linkUserId: 'user-two', linkReauthenticated: true },
      ),
    ).rejects.toMatchObject({ code: 'OAUTH_CONFLICT' });

    expect(mocks.createSession).not.toHaveBeenCalled();
  });

  it('refuses implicit OAuth provider linking for an OAuth-only account', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-oauth-only',
      email: 'oauth-only@example.com',
      emailVerified: true,
      passwordHash: null,
      name: 'OAuth Only',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });

    const { resolveOAuthAccount } = await loadOAuthModule();
    await expect(
      resolveOAuthAccount({
        provider: 'google',
        providerUserId: 'google-456',
        email: 'oauth-only@example.com',
        name: 'OAuth Only',
        username: 'oauth-only',
        avatarUrl: 'https://example.com/avatar.png',
      }),
    ).rejects.toMatchObject({ code: 'OAUTH_LINK_REQUIRES_LOGIN' });

    const links = await db.select().from(schema.oauthAccounts);
    expect(links).toHaveLength(0);
    expect(mocks.createSession).not.toHaveBeenCalled();
  });

  it('requires a fresh reauth marker for explicit OAuth linking', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-password',
      email: 'password@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Password User',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });

    const { resolveOAuthAccount } = await loadOAuthModule();

    await expect(
      resolveOAuthAccount(
        {
          provider: 'google',
          providerUserId: 'google-link',
          email: 'password@example.com',
          name: 'Password User',
        },
        { userAgent: 'settings', linkUserId: 'user-password' },
      ),
    ).rejects.toMatchObject({ code: 'REAUTH_REQUIRED' });

    const links = await db.select().from(schema.oauthAccounts);
    expect(links).toHaveLength(0);
  });

  it('logs in an already-linked oauth account', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-linked',
      email: 'linked@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Linked User',
      role: 'admin',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.oauthAccounts).values({
      id: 'oauth-1',
      userId: 'user-linked',
      provider: 'github',
      providerUserId: 'github-123',
      providerEmail: 'linked@example.com',
      providerUsername: 'linked-user',
      providerAvatarUrl: null,
      createdAt: now,
      updatedAt: now,
    });

    const { resolveOAuthAccount } = await loadOAuthModule();
    const result = await resolveOAuthAccount(
      {
        provider: 'github',
        providerUserId: 'github-123',
        email: 'linked@example.com',
        name: 'Linked User',
      },
      { ipAddress: '127.0.0.1' },
    );

    expect(result.user.role).toBe('admin');
    expect(mocks.createSession).toHaveBeenCalledWith(
      { id: 'user-linked', role: 'admin' },
      { ipAddress: '127.0.0.1' },
    );
  });

  it('creates a new user when the oauth email is not known yet', async () => {
    const { resolveOAuthAccount } = await loadOAuthModule();
    const result = await resolveOAuthAccount(
      {
        provider: 'google',
        providerUserId: 'google-new',
        email: 'new-user@example.com',
        name: 'New OAuth User',
      },
      { userAgent: 'vitest' },
    );

    const [createdUser] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'new-user@example.com'))
      .limit(1);

    expect(createdUser).toBeTruthy();
    expect(result.user.email).toBe('new-user@example.com');
    expect(mocks.createSession).toHaveBeenCalledWith(
      { id: result.user.id, role: 'user' },
      { userAgent: 'vitest' },
    );
  });

  it('throws when an oauth account points at a soft-deleted user', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-deleted',
      email: 'deleted-oauth@example.com',
      emailVerified: true,
      passwordHash: null,
      name: 'Deleted OAuth',
      role: 'user',
      createdAt: now,
      updatedAt: now,
      deletedAt: now,
    });
    await db.insert(schema.oauthAccounts).values({
      id: 'oauth-deleted-user',
      userId: 'user-deleted',
      provider: 'github',
      providerUserId: 'github-deleted',
      providerEmail: 'deleted-oauth@example.com',
      providerUsername: 'deleted-oauth',
      providerAvatarUrl: null,
      createdAt: now,
      updatedAt: now,
    });

    const { resolveOAuthAccount } = await loadOAuthModule();

    await expect(
      resolveOAuthAccount({
        provider: 'github',
        providerUserId: 'github-deleted',
        email: 'deleted-oauth@example.com',
        name: 'Deleted OAuth',
      }),
    ).rejects.toThrow('User account has been deleted');
  });

  it('maps PostgreSQL uniqueness conflicts to a user-friendly oauth conflict error', async () => {
    const transactionSpy = vi.spyOn(db, 'transaction').mockImplementation((() => {
      throw { code: '23505' };
    }) as typeof db.transaction);

    const { resolveOAuthAccount } = await loadOAuthModule();

    await expect(
      resolveOAuthAccount({
        provider: 'google',
        providerUserId: 'duplicate-provider-user',
        email: 'duplicate@example.com',
        name: 'Duplicate User',
      }),
    ).rejects.toThrow('An account with this provider or email already exists');

    transactionSpy.mockRestore();
  });
});
