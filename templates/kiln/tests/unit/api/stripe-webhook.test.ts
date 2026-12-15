// @vitest-environment node
import { createHmac } from 'crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UserWebhookDispatch } from '@/services/user-webhook-delivery.service';

const afterMock = vi.hoisted(() => vi.fn<(callback: () => void | Promise<void>) => void>());

vi.mock('next/server', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/server')>();
  return {
    ...actual,
    after: afterMock,
  };
});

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

vi.mock('@/lib/site-config', () => ({
  SITE_CONFIG: {
    commerce: { enabled: true },
  },
}));

const handleWebhookEvent = vi.fn(async (): Promise<UserWebhookDispatch[]> => []);
vi.mock('@/services/billing.service', () => ({
  handleWebhookEvent,
}));

const deliverUserWebhookEvents = vi.fn<(
  dispatches: UserWebhookDispatch[],
) => Promise<void>>(async () => undefined);
vi.mock('@/services/user-webhook-delivery.service', () => ({
  deliverUserWebhookEvents,
}));

const sendBillingConfirmationEmails = vi.fn<(
  dispatches: UserWebhookDispatch[],
) => Promise<void>>(async () => undefined);
vi.mock('@/services/billing-email.service', () => ({
  sendBillingConfirmationEmails,
}));

const createBillingEventNotifications = vi.fn<(
  dispatches: UserWebhookDispatch[],
) => Promise<void>>(async () => undefined);
vi.mock('@/services/notification.service', () => ({
  createBillingEventNotifications,
}));

function stripeSignature(timestamp: number, signature: string) {
  return `t=${timestamp},v1=${signature}`;
}

function hmac(payload: string, secret: string, timestamp: number) {
  return createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex');
}

describe('POST /api/webhooks/stripe', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    afterMock.mockImplementation(() => undefined);
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';

    const { db } = await import('@/lib/db');
    const schema = await import('@/lib/db/schema');
    await db.delete(schema.stripeEvents);
  });

  it('accepts any valid v1 signature when Stripe sends multiple signatures during rotation', async () => {
    const payload = JSON.stringify({
      id: 'evt_rotation',
      type: 'customer.subscription.updated',
      data: { object: { id: 'sub_123' } },
    });
    const timestamp = Math.floor(Date.now() / 1000);
    const valid = hmac(payload, process.env.STRIPE_WEBHOOK_SECRET!, timestamp);
    const invalid = '0'.repeat(64);
    const signature = `${stripeSignature(timestamp, valid)},v1=${invalid}`;

    const { POST } = await import('@/app/api/webhooks/stripe/route');
    const response = await POST(new Request('http://localhost/api/webhooks/stripe', {
      method: 'POST',
      headers: {
        'stripe-signature': signature,
        'content-length': String(Buffer.byteLength(payload)),
      },
      body: payload,
    }) as import('next/server').NextRequest);

    expect(response.status).toBe(200);
    expect(handleWebhookEvent).toHaveBeenCalledWith(
      'customer.subscription.updated',
      { id: 'sub_123' },
      expect.anything(),
    );
  });

  it('rolls back event idempotency when webhook processing fails', async () => {
    handleWebhookEvent.mockRejectedValueOnce(new Error('processing failed'));

    const payload = JSON.stringify({
      id: 'evt_processing_failure',
      type: 'checkout.session.completed',
      data: { object: { id: 'cs_123' } },
    });
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = stripeSignature(timestamp, hmac(payload, process.env.STRIPE_WEBHOOK_SECRET!, timestamp));

    const { POST } = await import('@/app/api/webhooks/stripe/route');
    const response = await POST(new Request('http://localhost/api/webhooks/stripe', {
      method: 'POST',
      headers: {
        'stripe-signature': signature,
        'content-length': String(Buffer.byteLength(payload)),
      },
      body: payload,
    }) as import('next/server').NextRequest);

    const { db } = await import('@/lib/db');
    const schema = await import('@/lib/db/schema');
    const events = await db.select().from(schema.stripeEvents);

    expect(response.status).toBe(500);
    expect(events).toHaveLength(0);
  });

  it('acknowledges Stripe before post-commit fan-out settles', async () => {
    handleWebhookEvent.mockResolvedValueOnce([
      {
        userId: 'user_123',
        eventType: 'invoice.paid',
        data: { invoiceId: 'in_123' },
      },
    ]);

    const payload = JSON.stringify({
      id: 'evt_side_effect_latency',
      type: 'invoice.paid',
      data: { object: { id: 'in_123' } },
    });
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = stripeSignature(timestamp, hmac(payload, process.env.STRIPE_WEBHOOK_SECRET!, timestamp));

    const { POST } = await import('@/app/api/webhooks/stripe/route');
    const response = await POST(new Request('http://localhost/api/webhooks/stripe', {
        method: 'POST',
        headers: {
          'stripe-signature': signature,
          'content-length': String(Buffer.byteLength(payload)),
        },
        body: payload,
      }) as import('next/server').NextRequest);

    expect(response.status).toBe(200);
    expect(afterMock).toHaveBeenCalledTimes(1);
    expect(deliverUserWebhookEvents).not.toHaveBeenCalled();

    await afterMock.mock.calls[0]?.[0]();

    expect(deliverUserWebhookEvents).toHaveBeenCalledWith([
      {
        userId: 'user_123',
        eventType: 'invoice.paid',
        data: { invoiceId: 'in_123' },
      },
    ]);
  });
});
