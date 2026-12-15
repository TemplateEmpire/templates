import { describe, it, expect, beforeEach, vi } from 'vitest';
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

const postJsonToSafeUrlMock = vi.hoisted(() => vi.fn());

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
    postJsonToSafeUrlMock.mockResolvedValue({ status: 202, statusText: 'Accepted', body: 'accepted' });
    await db.delete(schema.webhookDeliveries);
    await db.delete(schema.webhookEvents);
    await db.delete(schema.apiKeys);
    await db.delete(schema.subscriptions);
    await db.delete(schema.webhooks);
    await db.delete(schema.plans);
    await db.delete(schema.users);

    const now = new Date().toISOString();
    await db.insert(schema.users).values([
      {
        id: 'user-1',
        email: 'test@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Test',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'user-2',
        email: 'free@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Free User',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
    ]);

    // Add a plan with limits
    await db.insert(schema.plans).values({
      id: 'plan-pro',
      name: 'Pro',
      slug: 'pro',
      priceMonthlyCents: 1900,
      priceAnnualCents: 19000,
      features: [],
      limits: { apiCallsPerMonth: 10000, apiKeys: 10, storageMb: 5120, webhooks: 5 },
      sortOrder: 1,
      active: true,
      createdAt: new Date().toISOString(),
    });

    await db.insert(schema.subscriptions).values({
      id: 'sub-1',
      userId: 'user-1',
      planId: 'plan-pro',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  });

  describe('API keys', () => {
    it('creates an API key with the configured prefix', async () => {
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

    it('treats trialing subscriptions as paid for API key limits', async () => {
      await db
        .update(schema.subscriptions)
        .set({ status: 'trialing' })
        .where(eq(schema.subscriptions.userId, 'user-1'));

      const { createApiKey } = await import('@/services/integration.service');

      await createApiKey('user-1', 'Trial Key 1');
      await expect(createApiKey('user-1', 'Trial Key 2')).resolves.toMatchObject({
        name: 'Trial Key 2',
      });
    });
  });

  describe('Webhooks', () => {
    it('creates a webhook with secret', async () => {
      const { createWebhook } = await import('@/services/integration.service');
      const result = await createWebhook('user-1', 'https://example.com/hook', ['invoice.paid']);
      expect(result.secret).toMatch(/^whsec_[a-f0-9]{48}$/);
      expect(result.url).toBe('https://example.com/hook');
      expect(result.events).toEqual(['invoice.paid']);
    });

    it('lists webhooks with their events', async () => {
      const { createWebhook, listWebhooks } = await import('@/services/integration.service');
      await createWebhook('user-1', 'https://a.com/hook', ['invoice.paid', 'subscription.created']);

      const result = await listWebhooks('user-1');
      expect(result.webhooks).toHaveLength(1);
      expect(result.webhooks[0]!.events).toHaveLength(2);
      // Secret should not be returned in list
      expect(result.webhooks[0]).not.toHaveProperty('secret');
    });

    it('updates a webhook', async () => {
      const { createWebhook, updateWebhook } = await import('@/services/integration.service');
      const hook = await createWebhook('user-1', 'https://a.com/hook', ['invoice.paid']);

      const result = await updateWebhook('user-1', hook.id, {
        url: 'https://b.com/hook',
        active: false,
      });

      expect(result.url).toBe('https://b.com/hook');
      expect(result.active).toBe(false);
    });

    it('deletes a webhook', async () => {
      const { createWebhook, deleteWebhook, listWebhooks } = await import('@/services/integration.service');
      const hook = await createWebhook('user-1', 'https://a.com/hook', ['invoice.paid']);
      await deleteWebhook('user-1', hook.id);

      const result = await listWebhooks('user-1');
      expect(result.webhooks).toHaveLength(0);
    });

    it('rejects localhost and metadata webhook URLs', async () => {
      const { createWebhook } = await import('@/services/integration.service');

      await expect(createWebhook('user-1', 'http://localhost/hook', ['invoice.paid']))
        .rejects.toThrow('public HTTP(S) endpoint');
      await expect(createWebhook('user-1', 'http://169.254.169.254/latest/meta-data', ['invoice.paid']))
        .rejects.toThrow('public HTTP(S) endpoint');
    });

    it('enforces webhook plan limits', async () => {
      const { createWebhook } = await import('@/services/integration.service');

      await expect(createWebhook('user-2', 'https://example.com/free', ['invoice.paid']))
        .rejects.toThrow('maximum of 0 webhooks');

      for (let i = 0; i < 5; i += 1) {
        await createWebhook('user-1', `https://example.com/hook-${i}`, ['invoice.paid']);
      }

      await expect(createWebhook('user-1', 'https://example.com/hook-6', ['invoice.paid']))
        .rejects.toThrow('maximum of 5 webhooks');
    });

    it('does not count inactive webhooks against the active webhook plan limit', async () => {
      const { createWebhook, updateWebhook } = await import('@/services/integration.service');

      const hooks = [];
      for (let i = 0; i < 5; i += 1) {
        hooks.push(await createWebhook('user-1', `https://example.com/hook-${i}`, ['invoice.paid']));
      }
      await updateWebhook('user-1', hooks[0]!.id, { active: false });

      await expect(
        createWebhook('user-1', 'https://example.com/replacement', ['invoice.paid']),
      ).resolves.toMatchObject({ active: true });
    });

    it('enforces webhook plan limits when reactivating inactive webhooks', async () => {
      const { createWebhook, updateWebhook } = await import('@/services/integration.service');

      const hooks = [];
      for (let i = 0; i < 5; i += 1) {
        hooks.push(await createWebhook('user-1', `https://example.com/hook-${i}`, ['invoice.paid']));
      }
      await updateWebhook('user-1', hooks[0]!.id, { active: false });
      await createWebhook('user-1', 'https://example.com/replacement', ['invoice.paid']);

      await expect(updateWebhook('user-1', hooks[0]!.id, { active: true }))
        .rejects.toThrow('maximum of 5 webhooks');
    });

    it('sends HMAC signature and does not follow redirects when testing webhook delivery', async () => {
      const fetchMock = vi.fn();
      vi.stubGlobal('fetch', fetchMock);

      const { createWebhook, testWebhook } = await import('@/services/integration.service');
      const hook = await createWebhook('user-1', 'https://example.com/hook', ['invoice.paid']);

      const result = await testWebhook('user-1', hook.id);

      expect(fetchMock).not.toHaveBeenCalled();
      expect(postJsonToSafeUrlMock).toHaveBeenCalledWith(
        hook.url,
        expect.any(String),
        expect.objectContaining({
          'Content-Type': 'application/json',
          'X-Webhook-Test': 'true',
        }),
        10000,
      );

      // Verify HMAC signature header is present
      const headers = postJsonToSafeUrlMock.mock.calls[0]![2] as Record<string, string>;
      expect(headers['X-Webhook-Signature']).toMatch(/^sha256=[a-f0-9]{64}$/);
      expect(result.signed).toBe(true);
      expect(result.responseStatus).toBe(202);
      expect(result.responseBody).toBe('accepted');
    });

    it('delivers matching user webhook events and records the delivery', async () => {
      const fetchMock = vi.fn();
      vi.stubGlobal('fetch', fetchMock);

      const { createWebhook } = await import('@/services/integration.service');
      const { deliverUserWebhookEvent } = await import('@/services/user-webhook-delivery.service');
      const hook = await createWebhook('user-1', 'https://example.com/hook', ['api_key.created']);

      await deliverUserWebhookEvent('user-1', 'api_key.created', { apiKeyId: 'key-1' });

      expect(fetchMock).not.toHaveBeenCalled();
      expect(postJsonToSafeUrlMock).toHaveBeenCalledWith(
        hook.url,
        expect.stringContaining('api_key.created'),
        expect.objectContaining({ 'X-Webhook-Event': 'api_key.created' }),
        5000,
      );
      const headers = postJsonToSafeUrlMock.mock.calls[0]![2] as Record<string, string>;
      expect(headers['X-Webhook-Event']).toBe('api_key.created');
      expect(headers['X-Webhook-Signature']).toMatch(/^sha256=[a-f0-9]{64}$/);

      const deliveries = await db.select().from(schema.webhookDeliveries);
      expect(deliveries).toHaveLength(1);
      expect(deliveries[0]).toMatchObject({
        webhookId: hook.id,
        eventType: 'api_key.created',
        responseStatus: 202,
        responseBody: 'accepted',
      });
    });

    it('does not deliver user webhook events for soft-deleted users', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        status: 202,
        text: async () => 'accepted',
      } as Response);
      vi.stubGlobal('fetch', fetchMock);

      const { createWebhook } = await import('@/services/integration.service');
      const { deliverUserWebhookEvent } = await import('@/services/user-webhook-delivery.service');
      await createWebhook('user-1', 'https://example.com/hook', ['api_key.created']);
      await db
        .update(schema.users)
        .set({ deletedAt: new Date().toISOString() })
        .where(eq(schema.users.id, 'user-1'));

      await deliverUserWebhookEvent('user-1', 'api_key.created', { apiKeyId: 'key-1' });

      expect(fetchMock).not.toHaveBeenCalled();
      const deliveries = await db.select().from(schema.webhookDeliveries);
      expect(deliveries).toHaveLength(0);
    });
  });
});
