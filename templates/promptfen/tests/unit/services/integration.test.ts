import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as schema from '@/lib/db/schema';

const { postJsonToSafeUrlMock } = vi.hoisted(() => ({
  postJsonToSafeUrlMock: vi.fn(),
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

vi.mock('dns/promises', () => {
  const lookupMock = vi.fn(async (hostname: string) => {
    const records: Record<string, Array<{ address: string; family: 4 | 6 }>> = {
      'example.com': [{ address: '93.184.216.34', family: 4 }],
      'a.com': [{ address: '1.2.3.4', family: 4 }],
      'b.com': [{ address: '2.3.4.5', family: 4 }],
    };
    return records[hostname] ?? [{ address: '8.8.8.8', family: 4 }];
  });
  return {
    lookup: lookupMock,
    default: { lookup: lookupMock },
  };
});

vi.mock('@/services/integration.security', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/integration.security')>();
  return {
    ...actual,
    postJsonToSafeUrl: postJsonToSafeUrlMock,
  };
});

import { db } from '@/lib/db';

describe('integration service', () => {
  beforeEach(async () => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    postJsonToSafeUrlMock.mockReset();
    postJsonToSafeUrlMock.mockResolvedValue({
      status: 200,
      statusText: 'OK',
      body: 'ok',
    });
    await db.delete(schema.webhookDeliveries);
    await db.delete(schema.webhookEvents);
    await db.delete(schema.apiKeys);
    await db.delete(schema.webhooks);
    await db.delete(schema.users);

    await db.insert(schema.users).values({
      id: 'user-1',
      email: 'test@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Test',
      role: 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

  });

  describe('API keys', () => {
    it('creates an API key with app_live_ prefix', async () => {
      const { createApiKey } = await import('@/services/integration.service');
      const result = await createApiKey('user-1', 'Test Key');
      expect(result.key).toMatch(/^app_live_[a-f0-9]{32}$/);
      expect(result.prefix).toMatch(/^app_live_[a-f0-9]{7}$/);
      expect(result.name).toBe('Test Key');
    });

    it('lists API keys without exposing the full key', async () => {
      const { createApiKey, listApiKeys } = await import('@/services/integration.service');
      await createApiKey('user-1', 'Key 1');
      await createApiKey('user-1', 'Key 2');

      const result = await listApiKeys('user-1');
      expect(result.keys).toHaveLength(2);
      // Keys should only have prefix, not the full key
      expect(result.keys[0]).not.toHaveProperty('key');
    });

    it('revokes an API key', async () => {
      const { createApiKey, revokeApiKey, listApiKeys } = await import('@/services/integration.service');
      const key = await createApiKey('user-1', 'To Revoke');
      await revokeApiKey('user-1', key.id);

      const result = await listApiKeys('user-1');
      expect(result.keys[0]!.revokedAt).not.toBeNull();
    });

    it('throws NotFoundError when revoking non-existent key', async () => {
      const { revokeApiKey } = await import('@/services/integration.service');
      await expect(revokeApiKey('user-1', 'nonexistent')).rejects.toThrow('not found');
    });
  });

  describe('Webhooks', () => {
    it('creates a webhook with secret', async () => {
      const { createWebhook } = await import('@/services/integration.service');
      const result = await createWebhook('user-1', 'https://example.com/hook', ['ai.message.created']);
      expect(result.secret).toMatch(/^whsec_[a-f0-9]{48}$/);
      expect(result.url).toBe('https://example.com/hook');
      expect(result.events).toEqual(['ai.message.created']);
    });

    it('lists webhooks with their events', async () => {
      const { createWebhook, listWebhooks } = await import('@/services/integration.service');
      await createWebhook('user-1', 'https://a.com/hook', ['ai.message.created', 'ai.usage.threshold']);

      const result = await listWebhooks('user-1');
      expect(result.webhooks).toHaveLength(1);
      expect(result.webhooks[0]!.events).toHaveLength(2);
      // Secret should not be returned in list
      expect(result.webhooks[0]).not.toHaveProperty('secret');
    });

    it('updates a webhook', async () => {
      const { createWebhook, updateWebhook } = await import('@/services/integration.service');
      const hook = await createWebhook('user-1', 'https://a.com/hook', ['ai.message.created']);

      const result = await updateWebhook('user-1', hook.id, {
        url: 'https://b.com/hook',
        active: false,
      });

      expect(result.url).toBe('https://b.com/hook');
      expect(result.active).toBe(false);
    });

    it('deletes a webhook', async () => {
      const { createWebhook, deleteWebhook, listWebhooks } = await import('@/services/integration.service');
      const hook = await createWebhook('user-1', 'https://a.com/hook', ['ai.message.created']);
      await deleteWebhook('user-1', hook.id);

      const result = await listWebhooks('user-1');
      expect(result.webhooks).toHaveLength(0);
    });

    it('rejects localhost and metadata webhook URLs', async () => {
      const { createWebhook } = await import('@/services/integration.service');

      await expect(createWebhook('user-1', 'http://localhost/hook', ['ai.message.created']))
        .rejects.toThrow('public HTTP(S) endpoint');
      await expect(createWebhook('user-1', 'http://169.254.169.254/latest/meta-data', ['ai.message.created']))
        .rejects.toThrow('public HTTP(S) endpoint');
    });

    it('sends HMAC signature through the safe webhook transport', async () => {
      const { createWebhook, testWebhook } = await import('@/services/integration.service');
      const hook = await createWebhook('user-1', 'https://example.com/hook', ['ai.message.created']);

      const result = await testWebhook('user-1', hook.id);

      expect(postJsonToSafeUrlMock).toHaveBeenCalledWith(
        hook.url,
        expect.any(String),
        expect.objectContaining({
          'Content-Type': 'application/json',
          'X-Webhook-Test': 'true',
          'X-Webhook-Signature': expect.stringMatching(/^sha256=[a-f0-9]{64}$/),
        }),
      );

      const payload = JSON.parse(postJsonToSafeUrlMock.mock.calls[0]![1] as string) as {
        event: string;
      };
      expect(payload.event).toBe('webhook.test');
      expect(result.signed).toBe(true);
    });
  });
});
