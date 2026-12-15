// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

// Both side-effecting senders are fire-and-forget inside the handler; mock the
// module so we can assert dispatch without standing up SMTP.
const sendTrialEndingEmailMock = vi.hoisted(() => vi.fn(async () => undefined));
const sendDisputeAdminAlertEmailMock = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock('@/services/billing-email.service', () => ({
  sendTrialEndingEmail: sendTrialEndingEmailMock,
  sendDisputeAdminAlertEmail: sendDisputeAdminAlertEmailMock,
  sendBillingConfirmationEmails: vi.fn(async () => undefined),
}));

import { db } from '@/lib/db';

async function loadBillingModule() {
  vi.resetModules();
  return import('@/services/billing.service');
}

describe('billing webhook: dispute & trial handlers', () => {
  const originalEnv = { ...process.env };

  beforeEach(async () => {
    vi.clearAllMocks();
    await db.delete(schema.disputes);
    await db.delete(schema.subscriptions);
    await db.delete(schema.plans);
    await db.delete(schema.users);

    process.env = {
      ...originalEnv,
      DEMO_MODE: 'false',
      STRIPE_SECRET_KEY: 'sk_test_123',
      STRIPE_WEBHOOK_SECRET: 'whsec_test',
    };

    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-1',
      email: 'disputes@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Dispute User',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.plans).values({
      id: 'plan-pro',
      name: 'Pro',
      slug: 'pro',
      priceMonthlyCents: 1900,
      priceAnnualCents: 19000,
      features: [],
      limits: {},
      sortOrder: 1,
      active: true,
      createdAt: now,
    });
    await db.insert(schema.subscriptions).values({
      id: 'sub-1',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_disp',
      stripeSubscriptionId: 'sub_disp',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.resetModules();
  });

  it('persists a dispute row, links it to the local user, and alerts support', async () => {
    const { handleWebhookEvent } = await loadBillingModule();

    const dispatches = await handleWebhookEvent('charge.dispute.created', {
      id: 'dp_1',
      charge: 'ch_1',
      customer: 'cus_disp',
      amount: 2500,
      currency: 'usd',
      reason: 'fraudulent',
      status: 'needs_response',
    });

    expect(dispatches).toEqual([]);

    const [row] = await db
      .select()
      .from(schema.disputes)
      .where(eq(schema.disputes.stripeDisputeId, 'dp_1'))
      .limit(1);
    expect(row).toMatchObject({
      stripeDisputeId: 'dp_1',
      stripeChargeId: 'ch_1',
      amountCents: 2500,
      currency: 'usd',
      reason: 'fraudulent',
      status: 'needs_response',
      userId: 'user-1',
    });

    expect(sendDisputeAdminAlertEmailMock).toHaveBeenCalledWith(
      expect.objectContaining({
        disputeId: 'dp_1',
        chargeId: 'ch_1',
        status: 'needs_response',
        userId: 'user-1',
        amountFormatted: '25.00 USD',
      }),
    );
  });

  it('tracks the dispute lifecycle: charge.dispute.updated refreshes status in place and does not re-alert', async () => {
    const { handleWebhookEvent } = await loadBillingModule();

    await handleWebhookEvent('charge.dispute.created', {
      id: 'dp_life',
      charge: 'ch_life',
      customer: 'cus_disp',
      amount: 3000,
      currency: 'usd',
      status: 'needs_response',
    });
    // Stripe fires charge.dispute.updated as the dispute moves through review.
    await handleWebhookEvent('charge.dispute.updated', {
      id: 'dp_life',
      charge: 'ch_life',
      customer: 'cus_disp',
      amount: 3000,
      currency: 'usd',
      status: 'won',
    });
    await handleWebhookEvent('charge.dispute.closed', {
      id: 'dp_life',
      charge: 'ch_life',
      customer: 'cus_disp',
      amount: 3000,
      currency: 'usd',
      status: 'won',
    });

    const rows = await db
      .select()
      .from(schema.disputes)
      .where(eq(schema.disputes.stripeDisputeId, 'dp_life'));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.status).toBe('won');
    // The "respond before the deadline" alert fires only on creation, not on
    // every lifecycle update — exactly one alert for the three events.
    expect(sendDisputeAdminAlertEmailMock).toHaveBeenCalledTimes(1);
  });

  it('is idempotent on redelivery: updates status in place without a duplicate row', async () => {
    const { handleWebhookEvent } = await loadBillingModule();

    await handleWebhookEvent('charge.dispute.created', {
      id: 'dp_dup',
      charge: 'ch_dup',
      customer: 'cus_disp',
      amount: 1000,
      currency: 'usd',
      status: 'needs_response',
    });
    await handleWebhookEvent('charge.dispute.created', {
      id: 'dp_dup',
      charge: 'ch_dup',
      customer: 'cus_disp',
      amount: 1000,
      currency: 'usd',
      status: 'won',
    });

    const rows = await db
      .select()
      .from(schema.disputes)
      .where(eq(schema.disputes.stripeDisputeId, 'dp_dup'));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.status).toBe('won');
  });

  it('persists the dispute even when no local user matches the Stripe customer', async () => {
    const { handleWebhookEvent } = await loadBillingModule();

    await handleWebhookEvent('charge.dispute.created', {
      id: 'dp_orphan',
      charge: 'ch_orphan',
      customer: 'cus_unknown',
      amount: 500,
      currency: 'usd',
      status: 'needs_response',
    });

    const [row] = await db
      .select()
      .from(schema.disputes)
      .where(eq(schema.disputes.stripeDisputeId, 'dp_orphan'))
      .limit(1);
    expect(row?.userId).toBeNull();
    expect(sendDisputeAdminAlertEmailMock).toHaveBeenCalledWith(
      expect.objectContaining({ userId: null }),
    );
  });

  it('skips persistence and alerting when the dispute id is missing', async () => {
    const { handleWebhookEvent } = await loadBillingModule();

    await handleWebhookEvent('charge.dispute.created', {
      charge: 'ch_x',
      customer: 'cus_disp',
      amount: 100,
      currency: 'usd',
    });

    const rows = await db.select().from(schema.disputes);
    expect(rows).toHaveLength(0);
    expect(sendDisputeAdminAlertEmailMock).not.toHaveBeenCalled();
  });

  it('sends a trial-ending email for customer.subscription.trial_will_end', async () => {
    const { handleWebhookEvent } = await loadBillingModule();

    await handleWebhookEvent('customer.subscription.trial_will_end', { id: 'sub_disp' });

    expect(sendTrialEndingEmailMock).toHaveBeenCalledWith('sub_disp');
  });

  it('no-ops dispute handling in demo mode (no Stripe key) and never alerts', async () => {
    process.env.DEMO_MODE = 'true';
    delete process.env.STRIPE_SECRET_KEY;
    const { handleWebhookEvent } = await loadBillingModule();

    await handleWebhookEvent('charge.dispute.created', {
      id: 'dp_demo',
      customer: 'cus_disp',
      amount: 100,
      currency: 'usd',
    });

    const rows = await db.select().from(schema.disputes);
    expect(rows).toHaveLength(0);
    expect(sendDisputeAdminAlertEmailMock).not.toHaveBeenCalled();
  });
});
