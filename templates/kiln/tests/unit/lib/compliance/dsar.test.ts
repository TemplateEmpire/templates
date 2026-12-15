// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';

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
import * as schema from '@/lib/db/schema';
import { SITE_CONFIG } from '@/lib/site-config';
import { collectUserData } from '@/lib/compliance/dsar';
import { hashRateLimitUserId } from '@/lib/rate-limit-keys';

describe('collectUserData (DSAR)', () => {
  it('returns the export envelope shape with empty arrays for tables the user has no rows in', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-empty',
      email: 'empty@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Empty',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });

    const data = await collectUserData('user-empty');
    expect(data.schemaVersion).toBe(1);
    expect(data.source).toBe(SITE_CONFIG.productName);
    expect(typeof data.exportedAt).toBe('string');
    expect(data.tables.users).toHaveLength(1);
    expect(data.tables.sessions).toEqual([]);
    expect(data.tables.subscriptions).toEqual([]);
    expect(data.tables.invoices).toEqual([]);
  });

  it('strips secrets (passwordHash, tokenHash, keyHash) from the export', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-secret',
      email: 'secret@example.com',
      emailVerified: true,
      passwordHash: 'super-secret-hash',
      name: 'Secret',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.sessions).values({
      id: 'sess-1',
      userId: 'user-secret',
      tokenHash: 'super-secret-token-hash',
      expiresAt: new Date(Date.now() + 86400000).toISOString(),
      createdAt: now,
    });
    await db.insert(schema.apiKeys).values({
      id: 'key-1',
      userId: 'user-secret',
      name: 'Test key',
      keyPrefix: 'app_live_abc',
      keyHash: 'super-secret-key-hash',
      createdAt: now,
    });
    await db.insert(schema.webhooks).values({
      id: 'wh-secret',
      userId: 'user-secret',
      url: 'https://hooks.example/secret',
      encryptedSecret: 'super-secret-webhook-secret',
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    const data = await collectUserData('user-secret');
    expect(JSON.stringify(data)).not.toContain('super-secret-hash');
    expect(JSON.stringify(data)).not.toContain('super-secret-token-hash');
    expect(JSON.stringify(data)).not.toContain('super-secret-key-hash');
    expect(JSON.stringify(data)).not.toContain('super-secret-webhook-secret');
    // But identifying metadata IS present so the user can prove they had the row.
    expect(data.tables.apiKeys[0]).toMatchObject({ name: 'Test key', keyPrefix: 'app_live_abc' });
    expect(data.tables.webhooks[0]).toMatchObject({ id: 'wh-secret', url: 'https://hooks.example/secret' });
  });

  it('includes webhookEvents and webhookDeliveries scoped to the user via webhook-id join', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-hooks',
      email: 'hooks@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Hooks',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    // user-other has their own webhook + delivery — must NOT appear in user-hooks' export.
    await db.insert(schema.users).values({
      id: 'user-other',
      email: 'other@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Other',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.webhooks).values([
      {
        id: 'wh-hooks',
        userId: 'user-hooks',
        url: 'https://hooks.example/webhook',
        encryptedSecret: 'encrypted-blob',
        active: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'wh-other',
        userId: 'user-other',
        url: 'https://other.example/webhook',
        encryptedSecret: 'encrypted-blob',
        active: true,
        createdAt: now,
        updatedAt: now,
      },
    ]);
    await db.insert(schema.webhookEvents).values([
      { webhookId: 'wh-hooks', eventType: 'user.created' },
      { webhookId: 'wh-hooks', eventType: 'user.updated' },
      { webhookId: 'wh-other', eventType: 'user.created' },
    ]);
    await db.insert(schema.webhookDeliveries).values([
      {
        id: 'dlv-1',
        webhookId: 'wh-hooks',
        eventType: 'user.created',
        payload: '{}',
        responseStatus: 200,
        responseBody: 'ok',
        deliveredAt: now,
      },
      {
        id: 'dlv-2',
        webhookId: 'wh-other',
        eventType: 'user.created',
        payload: '{}',
        responseStatus: 200,
        responseBody: 'ok',
        deliveredAt: now,
      },
    ]);

    const data = await collectUserData('user-hooks');
    expect(data.tables.webhooks).toHaveLength(1);
    expect(data.tables.webhookEvents).toHaveLength(2);
    expect(data.tables.webhookDeliveries).toHaveLength(1);
    expect((data.tables.webhookDeliveries[0] as { id: string }).id).toBe('dlv-1');
  });

  it('includes uploads and activities owned by the requested user', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values([
      {
        id: 'user-data',
        email: 'data@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Data',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'user-foreign-data',
        email: 'foreign-data@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Foreign Data',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
    ]);
    await db.insert(schema.uploads).values([
      {
        id: 'upload-owned',
        userId: 'user-data',
        filename: 'owned.png',
        mimeType: 'image/png',
        size: 64,
        storageKey: 'uploads/owned.png',
        storageProvider: 'local',
        createdAt: now,
      },
      {
        id: 'upload-foreign',
        userId: 'user-foreign-data',
        filename: 'foreign.png',
        mimeType: 'image/png',
        size: 64,
        storageKey: 'uploads/foreign.png',
        storageProvider: 'local',
        createdAt: now,
      },
    ]);
    await db.insert(schema.activities).values([
      {
        id: 'activity-owned',
        userId: 'user-data',
        entityType: 'user',
        entityId: 'user-data',
        type: 'profile.updated',
        createdAt: now,
      },
      {
        id: 'activity-foreign',
        userId: 'user-foreign-data',
        entityType: 'user',
        entityId: 'user-foreign-data',
        type: 'profile.updated',
        createdAt: now,
      },
    ]);

    const data = await collectUserData('user-data');

    expect(data.tables.uploads).toHaveLength(1);
    expect(data.tables.uploads[0]).toMatchObject({ id: 'upload-owned' });
    expect(data.tables.activities).toHaveLength(1);
    expect(data.tables.activities[0]).toMatchObject({ id: 'activity-owned' });
  });

  it('returns empty webhook child arrays when the user has no webhooks (no SQL with empty IN ())', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-no-hooks',
      email: 'nohooks@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'NoHooks',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    const data = await collectUserData('user-no-hooks');
    expect(data.tables.webhooks).toEqual([]);
    expect(data.tables.webhookEvents).toEqual([]);
    expect(data.tables.webhookDeliveries).toEqual([]);
  });

  it('only returns rows for the requested user (isolation)', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values([
      {
        id: 'alice',
        email: 'alice@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Alice',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'bob',
        email: 'bob@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Bob',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
    ]);
    await db.insert(schema.sessions).values([
      { id: 's-alice', userId: 'alice', tokenHash: 'a', expiresAt: new Date(Date.now() + 86400000).toISOString(), createdAt: now },
      { id: 's-bob', userId: 'bob', tokenHash: 'b', expiresAt: new Date(Date.now() + 86400000).toISOString(), createdAt: now },
    ]);

    const aliceExport = await collectUserData('alice');
    expect(aliceExport.tables.users).toHaveLength(1);
    expect((aliceExport.tables.users[0] as { id: string }).id).toBe('alice');
    expect(aliceExport.tables.sessions).toHaveLength(1);
    expect((aliceExport.tables.sessions[0] as { id: string }).id).toBe('s-alice');
  });

  it('includes user-scoped privacy rate-limit rows', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-rate-limit',
      email: 'rate-limit@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Rate Limit',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.rateLimits).values([
      {
        key: 'account:export:user:user-rate-limit',
        windowStartMs: Date.now(),
        hitCount: 1,
        updatedAt: now,
      },
      {
        key: `account:export:user:${hashRateLimitUserId('other-user')}`,
        windowStartMs: Date.now(),
        hitCount: 1,
        updatedAt: now,
      },
    ]);

    const data = await collectUserData('user-rate-limit');

    expect(data.tables.rateLimits).toHaveLength(1);
    expect(data.tables.rateLimits[0]).toMatchObject({
      key: 'account:export:user:user-rate-limit',
    });
  });

  it('includes hashed user-scoped rate-limit rows without exposing unrelated user hashes', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-rate-limit-hashed',
      email: 'rate-limit-hashed@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Rate Limit Hashed',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    const userHash = hashRateLimitUserId('user-rate-limit-hashed');
    await db.insert(schema.rateLimits).values([
      {
        key: `account:export:user:${userHash}`,
        windowStartMs: Date.now(),
        hitCount: 1,
        updatedAt: now,
      },
      {
        key: `account:export:user:${hashRateLimitUserId('other-hashed-user')}`,
        windowStartMs: Date.now(),
        hitCount: 1,
        updatedAt: now,
      },
    ]);

    const data = await collectUserData('user-rate-limit-hashed');

    expect(data.tables.rateLimits).toHaveLength(1);
    expect(data.tables.rateLimits[0]).toMatchObject({
      key: `account:export:user:${userHash}`,
    });
  });
});
