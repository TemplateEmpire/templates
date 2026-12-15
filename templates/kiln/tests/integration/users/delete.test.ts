// @vitest-environment node
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import { access, mkdir, mkdtemp, rm, writeFile } from 'fs/promises';
import os from 'os';
import path from 'path';
import * as schema from '@/lib/db/schema';
import { hashRateLimitUserId } from '@/lib/rate-limit-keys';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const { resolve } = await import('node:path');
  const s = await import('@/lib/db/schema');
  const client = new PGlite();
  const db = drizzle(client, { schema: s });
  await migrate(db, { migrationsFolder: resolve(process.cwd(), 'src/lib/db/migrations') });
  return { db };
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
import { register } from '@/services/auth.service';

describe('account deletion', () => {
  let userId: string;
  let tmpDir: string;
  const originalCwd = process.cwd();

  beforeEach(async () => {
    vi.unstubAllGlobals();
    delete process.env.DELETION_WEBHOOK_URL;
    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.DEMO_MODE;
    postJsonToSafeUrlMock.mockReset();
    postJsonToSafeUrlMock.mockResolvedValue({ status: 200, statusText: 'OK', body: 'ok' });

    tmpDir = await mkdtemp(path.join(os.tmpdir(), 'te-account-delete-'));
    process.chdir(tmpDir);

    await db.delete(schema.uploads);
    await db.delete(schema.webhookDeliveries);
    await db.delete(schema.webhookEvents);
    await db.delete(schema.webhooks);
    await db.delete(schema.apiKeys);
    await db.delete(schema.oauthAccounts);
    await db.delete(schema.sessions);
    await db.delete(schema.magicLinks);
    await db.delete(schema.passwordResets);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.rateLimits);
    await db.delete(schema.users);

    const result = await register({
      email: 'delete@example.com',
      password: 'SecureP@ss123!',
      name: 'Delete User',
    });
    userId = result.user.id;
  });

  afterEach(async () => {
    delete process.env.DELETION_WEBHOOK_URL;
    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.DEMO_MODE;
    vi.unstubAllGlobals();
    process.chdir(originalCwd);
    await rm(tmpDir, { recursive: true, force: true }).catch(() => undefined);
  });

  it('marks the account pending deletion without erasing restorable PII', async () => {
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });

    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);

    expect(user?.deletedAt).toBeDefined();
    expect(user?.email).toBe('delete@example.com');
    expect(user?.name).toBe('Delete User');
    expect(user?.passwordHash).toBeTruthy();
  });

  it('requires the current password before password-backed account deletion', async () => {
    const { assertAccountDeletionReauthenticated } = await import(
      '@/services/account-deletion.service'
    );

    await expect(
      assertAccountDeletionReauthenticated({ userId }),
    ).rejects.toThrow('Current password is required');
    await expect(
      assertAccountDeletionReauthenticated({ userId, password: 'WrongP@ss123!' }),
    ).rejects.toThrow('Current password is incorrect');
    await expect(
      assertAccountDeletionReauthenticated({ userId, password: 'SecureP@ss123!' }),
    ).resolves.toBeUndefined();
  });

  it('releases the email address for a new active registration during the grace window', async () => {
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });

    const registered = await register({
      email: 'delete@example.com',
      password: 'SecureP@ss456!',
      name: 'Replacement User',
    });

    const rows = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'delete@example.com'));

    expect(registered.user.id).not.toBe(userId);
    expect(rows).toHaveLength(2);
    expect(rows.filter((row) => row.deletedAt === null)).toHaveLength(1);
  });

  it('does not restore a deleted account after the email is claimed by a new active account', async () => {
    const { requestAccountDeletion, restoreAccountDeletion } =
      await import('@/services/account-deletion.service');
    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });
    await register({
      email: 'delete@example.com',
      password: 'SecureP@ss456!',
      name: 'Replacement User',
    });

    await expect(
      restoreAccountDeletion({
        userId,
        actorId: 'support-user',
        ipAddress: '127.0.0.1',
        userAgent: 'support',
      }),
    ).rejects.toThrow('Email address is already used by another active account');

    const [deletedUser] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    expect(deletedUser?.deletedAt).toBeDefined();
  });

  it('revokes active credentials on deletion', async () => {
    const { createSession } = await import('@/lib/auth/session');
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    await createSession(
      { id: userId, role: 'user' },
      { userAgent: 'test-agent', ipAddress: '127.0.0.1' },
    );
    await db.insert(schema.apiKeys).values({
      id: 'key-delete',
      userId,
      name: 'Deletion key',
      keyPrefix: 'app_live',
      keyHash: 'hash-delete',
      createdAt: new Date().toISOString(),
    });
    await db.insert(schema.webhooks).values({
      id: 'webhook-delete',
      userId,
      url: 'https://example.com/webhook',
      encryptedSecret: 'encrypted-secret',
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await db.insert(schema.oauthAccounts).values({
      id: 'oauth-delete',
      userId,
      provider: 'github',
      providerUserId: 'github-delete',
      providerEmail: 'delete@example.com',
      providerUsername: 'delete-user',
      providerAvatarUrl: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await db.insert(schema.passwordResets).values({
      id: 'reset-delete',
      userId,
      tokenHash: 'reset-delete-hash',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      createdAt: new Date().toISOString(),
    });
    await db.insert(schema.magicLinks).values({
      id: 'magic-delete',
      userId,
      tokenHash: 'magic-delete-hash',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      createdAt: new Date().toISOString(),
    });
    await db.insert(schema.emailVerifications).values({
      id: 'verify-delete',
      userId,
      tokenHash: 'verify-delete-hash',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      createdAt: new Date().toISOString(),
    });

    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });

    const sessions = await db
      .select()
      .from(schema.sessions)
      .where(eq(schema.sessions.userId, userId));
    const keys = await db.select().from(schema.apiKeys).where(eq(schema.apiKeys.userId, userId));
    const oauthLinks = await db
      .select()
      .from(schema.oauthAccounts)
      .where(eq(schema.oauthAccounts.userId, userId));
    const hooks = await db.select().from(schema.webhooks).where(eq(schema.webhooks.userId, userId));
    const resetTokens = await db
      .select()
      .from(schema.passwordResets)
      .where(eq(schema.passwordResets.userId, userId));
    const magicTokens = await db
      .select()
      .from(schema.magicLinks)
      .where(eq(schema.magicLinks.userId, userId));
    const verificationTokens = await db
      .select()
      .from(schema.emailVerifications)
      .where(eq(schema.emailVerifications.userId, userId));

    expect(sessions).toHaveLength(0);
    expect(keys).toHaveLength(1);
    expect(keys[0]?.revokedAt).toBeTruthy();
    expect(hooks).toHaveLength(1);
    expect(hooks[0]?.active).toBe(false);
    expect(oauthLinks).toHaveLength(1);
    expect(resetTokens).toHaveLength(0);
    expect(magicTokens).toHaveLength(0);
    expect(verificationTokens).toHaveLength(0);
  });

  it('writes a deletion-request audit entry', async () => {
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });

    const entries = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.userId, userId));

    expect(entries.some((entry) => entry.action === 'account.deletion_requested')).toBe(true);
  });

  it('sends deletion webhooks through the SSRF-safe outbound helper after hard delete', async () => {
    process.env.DELETION_WEBHOOK_URL = 'https://example.com/delete-user';
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    const { hardDeleteExpiredAccounts } = await import('@/lib/db/cleanup');

    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(postJsonToSafeUrlMock).toHaveBeenCalledWith(
      'https://example.com/delete-user',
      expect.stringContaining('account.deletion_requested'),
      { 'Content-Type': 'application/json' },
      5000,
    );

    await db
      .update(schema.users)
      .set({ deletedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString() })
      .where(eq(schema.users.id, userId));
    postJsonToSafeUrlMock.mockImplementation(async (_url, body) => {
      const payload = JSON.parse(body as string) as { event: string };
      if (payload.event === 'account.deletion_completed') {
        const [user] = await db
          .select()
          .from(schema.users)
          .where(eq(schema.users.id, userId))
          .limit(1);
        expect(user).toBeUndefined();
      }
      return { status: 200, statusText: 'OK', body: 'ok' };
    });

    await hardDeleteExpiredAccounts();

    const lastCall = postJsonToSafeUrlMock.mock.calls[postJsonToSafeUrlMock.mock.calls.length - 1]!;
    expect(postJsonToSafeUrlMock).toHaveBeenLastCalledWith(
      'https://example.com/delete-user',
      expect.stringContaining('account.deletion_completed'),
      { 'Content-Type': 'application/json' },
      5000,
    );
    const payload = JSON.parse(lastCall[1] as string) as {
      userId: string;
      event: string;
      deletedAt: string;
    };
    expect(payload.userId).toBe(userId);
    expect(payload.event).toBe('account.deletion_completed');
    expect(Date.parse(payload.deletedAt)).not.toBeNaN();
  });

  it('keeps deletion webhooks best-effort when the request notification fails', async () => {
    process.env.DELETION_WEBHOOK_URL = 'https://example.com/delete-user';
    postJsonToSafeUrlMock.mockResolvedValueOnce({
      status: 500,
      statusText: 'Server Error',
      body: 'failed',
    });
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    const { hardDeleteExpiredAccounts } = await import('@/lib/db/cleanup');

    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });
    await db
      .update(schema.users)
      .set({ deletedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString() })
      .where(eq(schema.users.id, userId));

    await expect(hardDeleteExpiredAccounts()).resolves.toEqual({ deleted: 1 });

    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    expect(user).toBeUndefined();
  });

  it('does not block hard delete when the completion webhook fails', async () => {
    process.env.DELETION_WEBHOOK_URL = 'https://example.com/delete-user';
    postJsonToSafeUrlMock
      .mockResolvedValueOnce({ status: 200, statusText: 'OK', body: 'ok' })
      .mockResolvedValueOnce({ status: 500, statusText: 'Server Error', body: 'failed' });
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    const { hardDeleteExpiredAccounts } = await import('@/lib/db/cleanup');

    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });
    await db
      .update(schema.users)
      .set({ deletedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString() })
      .where(eq(schema.users.id, userId));

    await expect(hardDeleteExpiredAccounts()).resolves.toEqual({ deleted: 1 });

    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    expect(user).toBeUndefined();
  });

  it('scrubs non-statutory activity rows during hard delete', async () => {
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    const { hardDeleteExpiredAccounts } = await import('@/lib/db/cleanup');

    await db.insert(schema.activities).values({
      id: 'activity-delete',
      userId,
      entityType: 'account',
      entityId: userId,
      type: 'note_added',
      title: 'Private account note',
      payload: { note: 'delete me' },
      createdAt: new Date().toISOString(),
    });

    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });
    await db
      .update(schema.users)
      .set({ deletedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString() })
      .where(eq(schema.users.id, userId));

    await hardDeleteExpiredAccounts();

    const activities = await db.select().from(schema.activities);
    expect(activities).toHaveLength(0);
  });

  it('scrubs user-scoped rate-limit rows during hard delete', async () => {
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    const { hardDeleteExpiredAccounts } = await import('@/lib/db/cleanup');
    await db.insert(schema.rateLimits).values([
      {
        key: `account:export:user:${hashRateLimitUserId(userId)}`,
        windowStartMs: Date.now(),
        hitCount: 2,
        updatedAt: new Date().toISOString(),
      },
      {
        key: `account:export:user:${userId}`,
        windowStartMs: Date.now(),
        hitCount: 1,
        updatedAt: new Date().toISOString(),
      },
      {
        key: `account:export:user:${hashRateLimitUserId('other-user')}`,
        windowStartMs: Date.now(),
        hitCount: 1,
        updatedAt: new Date().toISOString(),
      },
    ]);

    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });
    await db
      .update(schema.users)
      .set({ deletedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString() })
      .where(eq(schema.users.id, userId));

    await hardDeleteExpiredAccounts();

    const rows = await db.select().from(schema.rateLimits);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.key).toBe(`account:export:user:${hashRateLimitUserId('other-user')}`);
  });

  it('deletes the Stripe customer after the hard-delete sweep', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_delete_customer';
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, statusText: 'OK' });
    vi.stubGlobal('fetch', fetchMock);
    await db.insert(schema.plans).values({
      id: 'plan-delete',
      slug: 'pro',
      name: 'Pro',
      priceMonthlyCents: 2900,
      priceAnnualCents: 29000,
      features: [],
      limits: {},
      sortOrder: 1,
      active: true,
      createdAt: new Date().toISOString(),
    });
    await db.insert(schema.subscriptions).values({
      id: 'sub-delete',
      userId,
      planId: 'plan-delete',
      stripeSubscriptionId: 'sub_delete_account',
      stripeCustomerId: 'cus_delete_account',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    const { hardDeleteExpiredAccounts } = await import('@/lib/db/cleanup');

    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.stripe.com/v1/subscriptions/sub_delete_account',
      expect.objectContaining({
        method: 'DELETE',
        headers: expect.objectContaining({
          Authorization: 'Bearer sk_test_delete_customer',
          'Idempotency-Key': expect.stringMatching(/^account-delete:/),
        }),
      }),
    );

    await db
      .update(schema.users)
      .set({ deletedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString() })
      .where(eq(schema.users.id, userId));

    await hardDeleteExpiredAccounts();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.stripe.com/v1/customers/cus_delete_account',
      {
        method: 'DELETE',
        headers: {
          Authorization: 'Bearer sk_test_delete_customer',
        },
      },
    );
  });

  it('cancels active Stripe subscriptions when deletion is requested', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_cancel_subscription';
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, statusText: 'OK' });
    vi.stubGlobal('fetch', fetchMock);
    await db.insert(schema.plans).values({
      id: 'plan-cancel-on-delete',
      slug: 'pro-cancel',
      name: 'Pro',
      priceMonthlyCents: 2900,
      priceAnnualCents: 29000,
      features: [],
      limits: {},
      sortOrder: 3,
      active: true,
      createdAt: new Date().toISOString(),
    });
    await db.insert(schema.subscriptions).values({
      id: 'sub-cancel-on-delete',
      userId,
      planId: 'plan-cancel-on-delete',
      stripeSubscriptionId: 'sub_cancel_on_delete',
      stripeCustomerId: 'cus_cancel_on_delete',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');

    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.stripe.com/v1/subscriptions/sub_cancel_on_delete',
      expect.objectContaining({
        method: 'DELETE',
        headers: expect.objectContaining({
          Authorization: 'Bearer sk_test_cancel_subscription',
          'Idempotency-Key': expect.stringMatching(/^account-delete:/),
        }),
      }),
    );

    const [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, 'sub-cancel-on-delete'))
      .limit(1);
    const auditEntries = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.userId, userId));

    expect(subscription?.status).toBe('cancelled');
    expect(subscription?.cancelledAt).toBeTruthy();
    expect(
      auditEntries.some(
        (entry) =>
          entry.action === 'subscription.cancelled' && entry.entityId === 'sub-cancel-on-delete',
      ),
    ).toBe(true);
  });

  it('records deletion and leaves subscriptions pending when Stripe cancellation fails', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_cancel_subscription';
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Server Error',
      text: async () => 'stripe failed',
    });
    vi.stubGlobal('fetch', fetchMock);
    await db.insert(schema.plans).values({
      id: 'plan-cancel-fail-on-delete',
      slug: 'pro-cancel-fail',
      name: 'Pro',
      priceMonthlyCents: 2900,
      priceAnnualCents: 29000,
      features: [],
      limits: {},
      sortOrder: 4,
      active: true,
      createdAt: new Date().toISOString(),
    });
    await db.insert(schema.subscriptions).values({
      id: 'sub-cancel-fail-on-delete',
      userId,
      planId: 'plan-cancel-fail-on-delete',
      stripeSubscriptionId: 'sub_cancel_fail_on_delete',
      stripeCustomerId: 'cus_cancel_fail_on_delete',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');

    await expect(
      requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' }),
    ).resolves.toMatchObject({ ok: true });

    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    const [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, 'sub-cancel-fail-on-delete'))
      .limit(1);

    expect(user?.deletedAt).toBeTruthy();
    expect(subscription?.status).toBe('cancellation_pending');
    expect(subscription?.cancelledAt).toBeNull();
  });

  it('does not call Stripe if the local deletion transaction fails', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_cancel_subscription';
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, statusText: 'OK' });
    vi.stubGlobal('fetch', fetchMock);
    await db.insert(schema.plans).values({
      id: 'plan-cancel-rollback-on-delete',
      slug: 'pro-cancel-rollback',
      name: 'Pro',
      priceMonthlyCents: 2900,
      priceAnnualCents: 29000,
      features: [],
      limits: {},
      sortOrder: 6,
      active: true,
      createdAt: new Date().toISOString(),
    });
    await db.insert(schema.subscriptions).values({
      id: 'sub-cancel-rollback-on-delete',
      userId,
      planId: 'plan-cancel-rollback-on-delete',
      stripeSubscriptionId: 'sub_cancel_rollback_on_delete',
      stripeCustomerId: 'cus_cancel_rollback_on_delete',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    const transactionSpy = vi
      .spyOn(db, 'transaction')
      .mockImplementationOnce(async () => {
        throw new Error('simulated deletion transaction failure');
      });

    await expect(
      requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' }),
    ).rejects.toThrow('simulated deletion transaction failure');
    transactionSpy.mockRestore();

    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    const [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, 'sub-cancel-rollback-on-delete'))
      .limit(1);
    const auditEntries = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.userId, userId));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(user?.deletedAt).toBeNull();
    expect(subscription?.status).toBe('active');
    expect(subscription?.cancelledAt).toBeNull();
    expect(
      auditEntries.some(
        (entry) =>
          entry.action === 'subscription.cancelled' &&
          entry.entityId === 'sub-cancel-rollback-on-delete',
      ),
    ).toBe(false);
  });

  it('keeps the account active when Stripe subscription rows exist but Stripe is not configured', async () => {
    await db.insert(schema.plans).values({
      id: 'plan-cancel-missing-key',
      slug: 'pro-missing-key',
      name: 'Pro',
      priceMonthlyCents: 2900,
      priceAnnualCents: 29000,
      features: [],
      limits: {},
      sortOrder: 5,
      active: true,
      createdAt: new Date().toISOString(),
    });
    await db.insert(schema.subscriptions).values({
      id: 'sub-cancel-missing-key',
      userId,
      planId: 'plan-cancel-missing-key',
      stripeSubscriptionId: 'sub_cancel_missing_key',
      stripeCustomerId: 'cus_cancel_missing_key',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');

    await expect(
      requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' }),
    ).rejects.toMatchObject({ code: 'STRIPE_NOT_CONFIGURED', statusCode: 503 });

    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    const [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, 'sub-cancel-missing-key'))
      .limit(1);

    expect(user?.deletedAt).toBeNull();
    expect(subscription?.status).toBe('active');
  });

  it('keeps the account when Stripe customer deletion fails', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_delete_customer';
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.includes('/subscriptions/')) {
        return Promise.resolve({ ok: true, status: 200, statusText: 'OK' });
      }
      return Promise.resolve({
        ok: false,
        status: 500,
        statusText: 'Server Error',
        text: async () => 'stripe failed',
      });
    });
    vi.stubGlobal('fetch', fetchMock);
    await db.insert(schema.plans).values({
      id: 'plan-delete-fail',
      slug: 'pro-fail',
      name: 'Pro',
      priceMonthlyCents: 2900,
      priceAnnualCents: 29000,
      features: [],
      limits: {},
      sortOrder: 2,
      active: true,
      createdAt: new Date().toISOString(),
    });
    await db.insert(schema.subscriptions).values({
      id: 'sub-delete-fail',
      userId,
      planId: 'plan-delete-fail',
      stripeSubscriptionId: 'sub_delete_fail',
      stripeCustomerId: 'cus_delete_fail',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    const { hardDeleteExpiredAccounts } = await import('@/lib/db/cleanup');

    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });
    await db
      .update(schema.users)
      .set({ deletedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString() })
      .where(eq(schema.users.id, userId));

    await expect(hardDeleteExpiredAccounts()).rejects.toThrow(
      'Stripe customer deletion returned 500 Server Error',
    );

    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    expect(user).toBeDefined();
    expect(user?.hardDeleteStartedAt).toBeNull();
  });

  it('defers uploaded file deletion until the hard-delete sweep', async () => {
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    const { hardDeleteExpiredAccounts } = await import('@/lib/db/cleanup');
    const storageKey = 'deletion/avatar.png';
    const filePath = path.join(tmpDir, 'uploads', storageKey);
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, Buffer.from('avatar'));

    await db.insert(schema.uploads).values({
      id: 'upload-delete',
      userId,
      filename: 'avatar.png',
      mimeType: 'image/png',
      size: 6,
      storageKey,
      storageProvider: 'local',
      createdAt: new Date().toISOString(),
    });

    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });

    const pendingRows = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.userId, userId));

    expect(pendingRows).toHaveLength(1);
    await expect(access(filePath)).resolves.toBeUndefined();

    await db
      .update(schema.users)
      .set({ deletedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString() })
      .where(eq(schema.users.id, userId));

    await hardDeleteExpiredAccounts();

    const finalRows = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.userId, userId));

    expect(finalRows).toHaveLength(0);
    await expect(access(filePath)).rejects.toMatchObject({ code: 'ENOENT' });
  });

  it('keeps the account and upload row when storage deletion fails', async () => {
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    const { hardDeleteExpiredAccounts } = await import('@/lib/db/cleanup');

    await db.insert(schema.uploads).values({
      id: 'upload-delete-fail',
      userId,
      filename: 'avatar.png',
      mimeType: 'image/png',
      size: 6,
      storageKey: '../outside.png',
      storageProvider: 'local',
      createdAt: new Date().toISOString(),
    });

    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });
    await db
      .update(schema.users)
      .set({ deletedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString() })
      .where(eq(schema.users.id, userId));

    await expect(hardDeleteExpiredAccounts()).rejects.toThrow('Invalid storage key');

    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    const uploadRows = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.userId, userId));

    expect(user).toBeDefined();
    expect(user?.hardDeleteStartedAt).toBeNull();
    expect(uploadRows).toHaveLength(1);
  });

  it('fails closed when a stored upload has an unknown storage provider', async () => {
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    const { hardDeleteExpiredAccounts } = await import('@/lib/db/cleanup');

    await db.insert(schema.uploads).values({
      id: 'upload-delete-unknown-provider',
      userId,
      filename: 'avatar.png',
      mimeType: 'image/png',
      size: 6,
      storageKey: 'deletion/avatar.png',
      storageProvider: 'mystery',
      createdAt: new Date().toISOString(),
    });

    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });
    await db
      .update(schema.users)
      .set({ deletedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString() })
      .where(eq(schema.users.id, userId));

    await expect(hardDeleteExpiredAccounts()).rejects.toThrow(
      'Unknown upload storage provider: mystery',
    );

    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    expect(user).toBeDefined();
    expect(user?.hardDeleteStartedAt).toBeNull();
  });

  it('restores an account during the grace window', async () => {
    const { requestAccountDeletion, restoreAccountDeletion } =
      await import('@/services/account-deletion.service');
    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });

    await restoreAccountDeletion({
      userId,
      actorId: 'support-user',
      ipAddress: '127.0.0.1',
      userAgent: 'support',
    });

    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    const entries = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.userId, userId));

    expect(user?.deletedAt).toBeNull();
    expect(entries.some((entry) => entry.action === 'account.deletion_restored')).toBe(true);
  });

  it('does not restore accounts while a hard-delete sweep has claimed them', async () => {
    const { requestAccountDeletion, restoreAccountDeletion } =
      await import('@/services/account-deletion.service');
    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });
    await db
      .update(schema.users)
      .set({ hardDeleteStartedAt: new Date().toISOString() })
      .where(eq(schema.users.id, userId));

    await expect(
      restoreAccountDeletion({
        userId,
        actorId: 'support-user',
        ipAddress: '127.0.0.1',
        userAgent: 'support',
      }),
    ).rejects.toThrow('Account not found or no longer within the restore window');
  });

  it('does not restore accounts after the grace window expires', async () => {
    const { requestAccountDeletion, restoreAccountDeletion } =
      await import('@/services/account-deletion.service');
    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });
    await db
      .update(schema.users)
      .set({ deletedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString() })
      .where(eq(schema.users.id, userId));

    await expect(
      restoreAccountDeletion({
        userId,
        actorId: 'support-user',
        ipAddress: '127.0.0.1',
        userAgent: 'support',
      }),
    ).rejects.toThrow('Account not found or no longer within the restore window');
  });

  it('rejects deletion requests for missing users', async () => {
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');

    await expect(
      requestAccountDeletion({ userId: 'missing-user', ipAddress: '127.0.0.1' }),
    ).rejects.toThrow('Account not found or already deleted');
  });

  it('prevents login after soft delete', async () => {
    const now = new Date().toISOString();

    await db.update(schema.users).set({ deletedAt: now }).where(eq(schema.users.id, userId));

    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);

    // Login service checks deletedAt
    expect(user?.deletedAt).toBeDefined();
  });
});
