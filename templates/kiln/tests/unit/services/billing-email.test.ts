// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

const sendEmailMock = vi.hoisted(() => vi.fn(async () => undefined));

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const s = await import('@/lib/db/schema');
  const client = new PGlite();
  const db = drizzle(client, { schema: s });
  await migrate(db, { migrationsFolder: './src/lib/db/migrations' });
  return { db };
});

vi.mock('@/lib/email', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/email')>();
  return {
    ...actual,
    sendEmail: sendEmailMock,
  };
});

import { db } from '@/lib/db';
import { SITE_CONFIG } from '@/lib/site-config';
import {
  sendBillingConfirmationEmails,
  sendDisputeAdminAlertEmail,
  sendTrialEndingEmail,
} from '@/services/billing-email.service';

async function seedBillingRecipient() {
  const now = new Date().toISOString();
  await db.insert(schema.users).values({
    id: 'user-1',
    email: 'billing@example.com',
    emailVerified: true,
    passwordHash: null,
    name: 'Billing User',
    role: 'user',
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.plans).values({
    id: 'plan-pro',
    name: 'Pro',
    slug: 'pro',
    priceMonthlyCents: 2900,
    priceAnnualCents: 29000,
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
    stripeCustomerId: 'cus_123',
    stripeSubscriptionId: 'sub_123',
    status: 'active',
    currentPeriodStart: '2026-05-01T00:00:00.000Z',
    currentPeriodEnd: '2026-06-01T00:00:00.000Z',
    createdAt: now,
    updatedAt: now,
  });
}

describe('billing email service', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await db.delete(schema.notificationPreferences);
    await db.delete(schema.subscriptions);
    await db.delete(schema.plans);
    await db.delete(schema.users);
  });

  it('sends billing confirmation emails for paid invoice dispatches', async () => {
    await seedBillingRecipient();

    await sendBillingConfirmationEmails([
      {
        userId: 'user-1',
        eventType: 'invoice.paid',
        data: {
          invoiceId: 'in_123',
          amountCents: 2900,
          currency: 'usd',
          periodStart: '2026-05-01T00:00:00.000Z',
          periodEnd: '2026-06-01T00:00:00.000Z',
        },
      },
    ]);

    expect(sendEmailMock).toHaveBeenCalledWith(expect.objectContaining({
      to: 'billing@example.com',
      subject: expect.stringContaining('Invoice paid'),
      html: expect.stringContaining('$29.00'),
      text: expect.stringContaining('Billing period: 2026-05-01 - 2026-06-01.'),
    }));
  });

  it('honours disabled billing email preferences', async () => {
    await seedBillingRecipient();
    await db.insert(schema.notificationPreferences).values({
      id: 'pref-1',
      userId: 'user-1',
      notificationType: 'billing',
      emailEnabled: false,
      inAppEnabled: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await sendBillingConfirmationEmails([
      {
        userId: 'user-1',
        eventType: 'invoice.paid',
        data: {
          invoiceId: 'in_123',
          amountCents: 2900,
          currency: 'usd',
          periodStart: '2026-05-01T00:00:00.000Z',
          periodEnd: '2026-06-01T00:00:00.000Z',
        },
      },
    ]);

    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it('does not send billing confirmations to soft-deleted users', async () => {
    await seedBillingRecipient();
    await db
      .update(schema.users)
      .set({ deletedAt: new Date().toISOString() })
      .where(eq(schema.users.id, 'user-1'));

    await sendBillingConfirmationEmails([
      {
        userId: 'user-1',
        eventType: 'invoice.paid',
        data: {
          invoiceId: 'in_123',
          amountCents: 2900,
          currency: 'usd',
          periodStart: '2026-05-01T00:00:00.000Z',
          periodEnd: '2026-06-01T00:00:00.000Z',
        },
      },
    ]);

    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it('ignores non-invoice dispatches', async () => {
    await seedBillingRecipient();

    await sendBillingConfirmationEmails([
      {
        userId: 'user-1',
        eventType: 'subscription.created',
        data: { subscriptionId: 'sub_123' },
      },
    ]);

    expect(sendEmailMock).not.toHaveBeenCalled();

    const [user] = await db
      .select({ email: schema.users.email })
      .from(schema.users)
      .where(eq(schema.users.id, 'user-1'))
      .limit(1);
    expect(user?.email).toBe('billing@example.com');
  });
});

describe('trial-ending email', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await db.delete(schema.notificationPreferences);
    await db.delete(schema.subscriptions);
    await db.delete(schema.plans);
    await db.delete(schema.users);
  });

  it('resolves the local user from the Stripe subscription id and emails them', async () => {
    await seedBillingRecipient();

    await sendTrialEndingEmail('sub_123');

    expect(sendEmailMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'billing@example.com',
        subject: expect.stringContaining('trial is ending'),
        html: expect.stringContaining('Pro'),
      }),
    );
  });

  it('honours disabled billing email preferences', async () => {
    await seedBillingRecipient();
    await db.insert(schema.notificationPreferences).values({
      id: 'pref-1',
      userId: 'user-1',
      notificationType: 'billing',
      emailEnabled: false,
      inAppEnabled: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await sendTrialEndingEmail('sub_123');

    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it('silently no-ops when the Stripe subscription id is unknown', async () => {
    await seedBillingRecipient();

    await sendTrialEndingEmail('sub_does_not_exist');

    expect(sendEmailMock).not.toHaveBeenCalled();
  });
});

describe('dispute admin alert email', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('emails the configured support address with the dispute details', async () => {
    await sendDisputeAdminAlertEmail({
      disputeId: 'dp_42',
      chargeId: 'ch_42',
      amountFormatted: '25.00 USD',
      reason: 'fraudulent',
      status: 'needs_response',
      userId: 'user-1',
    });

    expect(sendEmailMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: SITE_CONFIG.contact.support,
        subject: expect.stringContaining('disputed'),
        html: expect.stringContaining('dp_42'),
      }),
    );
  });

  it('renders an unresolved user without throwing when no local user is linked', async () => {
    await sendDisputeAdminAlertEmail({
      disputeId: 'dp_43',
      amountFormatted: '5.00 USD',
      status: 'needs_response',
      userId: null,
    });

    expect(sendEmailMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: SITE_CONFIG.contact.support,
        html: expect.stringContaining('unresolved'),
      }),
    );
  });
});
