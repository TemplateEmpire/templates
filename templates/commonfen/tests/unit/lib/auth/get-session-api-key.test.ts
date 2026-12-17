// @vitest-environment node
import { createHash } from 'node:crypto';
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';
import { signAccessToken } from '@/lib/auth/jwt';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const { resolve } = await import('node:path');
  const schemaMod = await import('@/lib/db/schema');

  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, { migrationsFolder: resolve(process.cwd(), 'src/lib/db/migrations') });

  return { db: testDb };
});

import { db } from '@/lib/db';
import {
  getBrowserStreamSession,
  getSession,
  requireAdmin,
  requireApiKeySession,
  requireBearerSession,
  requireSession,
} from '@/lib/auth/get-session';

function makeRequest(authHeader?: string): NextRequest {
  const headers = new Headers();
  if (authHeader) {
    headers.set('authorization', authHeader);
  }

  return new NextRequest('http://localhost:3000/api/test', { headers });
}

describe('getSession API key and admin paths', () => {
  beforeEach(async () => {
    await db.delete(schema.analyticsEvents);
    await db.delete(schema.apiKeys);
    await db.delete(schema.users);

    const now = new Date().toISOString();
    await db.insert(schema.users).values([
      {
        id: 'admin-1',
        email: 'admin@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Admin User',
        role: 'admin',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'user-1',
        email: 'user@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Regular User',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
    ]);
  });

  it('authenticates valid API keys and updates lastUsedAt', async () => {
    const rawKey = 'app_live_example-key';
    const keyHash = createHash('sha256').update(rawKey).digest('hex');

    await db.insert(schema.apiKeys).values({
      id: 'key-1',
      userId: 'admin-1',
      name: 'Primary key',
      keyPrefix: 'app_live',
      keyHash,
      createdAt: new Date().toISOString(),
    });

    const session = await getSession(makeRequest(`Bearer ${rawKey}`));
    const [storedKey] = await db.select().from(schema.apiKeys).where(eq(schema.apiKeys.id, 'key-1')).limit(1);

    expect(session).toEqual({
      userId: 'admin-1',
      role: 'admin',
      emailVerified: true,
      authMethod: 'api_key',
      apiKeyId: 'key-1',
    });
    expect(storedKey?.lastUsedAt).toBeTruthy();
  });

  it('authenticates accepted legacy API key prefixes during upgrades', async () => {
    const rawKey = 'sk_live_legacy-key';
    const keyHash = createHash('sha256').update(rawKey).digest('hex');

    await db.insert(schema.apiKeys).values({
      id: 'key-legacy',
      userId: 'admin-1',
      name: 'Legacy key',
      keyPrefix: 'sk_live',
      keyHash,
      createdAt: new Date().toISOString(),
    });

    await expect(getSession(makeRequest(`Bearer ${rawKey}`))).resolves.toEqual({
      userId: 'admin-1',
      role: 'admin',
      emailVerified: true,
      authMethod: 'api_key',
      apiKeyId: 'key-legacy',
    });
  });

  it('returns null for revoked API keys', async () => {
    const rawKey = 'app_live_revoked-key';
    const keyHash = createHash('sha256').update(rawKey).digest('hex');

    await db.insert(schema.apiKeys).values({
      id: 'key-2',
      userId: 'user-1',
      name: 'Revoked key',
      keyPrefix: 'app_live',
      keyHash,
      revokedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    });

    const session = await getSession(makeRequest(`Bearer ${rawKey}`));
    expect(session).toBeNull();
  });

  it('returns null for API keys owned by soft-deleted users', async () => {
    const rawKey = 'app_live_deleted-user-key';
    const keyHash = createHash('sha256').update(rawKey).digest('hex');

    await db.update(schema.users)
      .set({ deletedAt: new Date().toISOString() })
      .where(eq(schema.users.id, 'user-1'));
    await db.insert(schema.apiKeys).values({
      id: 'key-deleted-user',
      userId: 'user-1',
      name: 'Deleted user key',
      keyPrefix: 'app_live',
      keyHash,
      createdAt: new Date().toISOString(),
    });

    const session = await getSession(makeRequest(`Bearer ${rawKey}`));
    expect(session).toBeNull();
  });

  it('allows admins through requireAdmin', async () => {
    const token = await signAccessToken({
      userId: 'admin-1',
      role: 'admin',
      emailVerified: true,
    });

    const session = await requireAdmin(makeRequest(`Bearer ${token}`));
    expect(session).toEqual({
      userId: 'admin-1',
      role: 'admin',
      emailVerified: true,
      authMethod: 'access_token',
    });
  });

  it('rejects API keys on browser stream lookup without recording key usage', async () => {
    const rawKey = 'app_live_browser-guard-key';
    const keyHash = createHash('sha256').update(rawKey).digest('hex');

    await db.insert(schema.apiKeys).values({
      id: 'key-browser-guard',
      userId: 'admin-1',
      name: 'Browser guard key',
      keyPrefix: 'app_live',
      keyHash,
      createdAt: new Date().toISOString(),
    });

    const request = makeRequest(`Bearer ${rawKey}`);
    await expect(getBrowserStreamSession(request)).resolves.toBeNull();

    const [storedKey] = await db
      .select()
      .from(schema.apiKeys)
      .where(eq(schema.apiKeys.id, 'key-browser-guard'))
      .limit(1);
    const apiRequestEvents = await db
      .select()
      .from(schema.analyticsEvents)
      .where(eq(schema.analyticsEvents.eventType, 'api_request'));

    expect(storedKey?.lastUsedAt).toBeNull();
    expect(apiRequestEvents).toHaveLength(0);
  });

  it('does not allow API keys to satisfy browser session guards', async () => {
    const rawKey = 'app_live_browser-guard-key';
    const keyHash = createHash('sha256').update(rawKey).digest('hex');

    await db.insert(schema.apiKeys).values({
      id: 'key-browser-guard',
      userId: 'admin-1',
      name: 'Browser guard key',
      keyPrefix: 'app_live',
      keyHash,
      createdAt: new Date().toISOString(),
    });

    const request = makeRequest(`Bearer ${rawKey}`);
    await expect(requireSession(request)).rejects.toThrow('Authentication required');
    await expect(requireAdmin(request)).rejects.toThrow('Authentication required');
  });

  it('allows explicit bearer routes to accept API keys without restoring browser guards', async () => {
    const rawKey = 'app_live_bearer-route-key';
    const keyHash = createHash('sha256').update(rawKey).digest('hex');

    await db.insert(schema.apiKeys).values({
      id: 'key-bearer-route',
      userId: 'user-1',
      name: 'Bearer route key',
      keyPrefix: 'app_live',
      keyHash,
      createdAt: new Date().toISOString(),
    });

    await expect(requireBearerSession(makeRequest(`Bearer ${rawKey}`))).resolves.toEqual({
      userId: 'user-1',
      role: 'user',
      emailVerified: true,
      authMethod: 'api_key',
      apiKeyId: 'key-bearer-route',
    });
  });

  it('requires explicit API-key auth for machine-facing routes', async () => {
    const rawKey = 'app_live_machine-key';
    const keyHash = createHash('sha256').update(rawKey).digest('hex');

    await db.insert(schema.apiKeys).values({
      id: 'key-machine',
      userId: 'user-1',
      name: 'Machine key',
      keyPrefix: 'app_live',
      keyHash,
      createdAt: new Date().toISOString(),
    });

    await expect(requireApiKeySession(makeRequest(`Bearer ${rawKey}`))).resolves.toEqual({
      userId: 'user-1',
      role: 'user',
      emailVerified: true,
      authMethod: 'api_key',
      apiKeyId: 'key-machine',
    });
  });

  it('rejects non-admin users in requireAdmin', async () => {
    const token = await signAccessToken({
      userId: 'user-1',
      role: 'user',
      emailVerified: true,
    });

    await expect(requireAdmin(makeRequest(`Bearer ${token}`))).rejects.toThrow('Admin access required');
  });
});
