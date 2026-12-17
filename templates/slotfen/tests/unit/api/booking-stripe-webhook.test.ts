// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createHmac } from 'crypto';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { PGlite } from '@electric-sql/pglite';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

vi.hoisted(() => {
  process.env.BOOKING_DB_TEST = 'true';
  process.env.STRIPE_SECRET_KEY = 'sk_test_booking_webhook';
  process.env.STRIPE_WEBHOOK_SECRET = 'whsec_booking_webhook';
  process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';
});

vi.mock('@/lib/db', async () => {
  const schemaMod = await import('@/lib/db/schema');
  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, { migrationsFolder: './src/lib/db/migrations' });
  return { db: testDb };
});

vi.mock('@/lib/site-config', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/site-config')>();
  return {
    ...original,
    SITE_CONFIG: {
      ...original.SITE_CONFIG,
      commerce: {
        ...original.SITE_CONFIG.commerce,
        enabled: true,
        mode: 'payment',
      },
    },
  };
});

import { db } from '@/lib/db';
import { POST } from '@/app/api/webhooks/stripe/route';

const now = '2026-05-12T10:00:00.000Z';
const webhookSecret = 'whsec_booking_webhook';

function signPayload(payload: string, timestamp = Math.floor(Date.now() / 1000)): string {
  const validSignature = createHmac('sha256', webhookSecret)
    .update(`${timestamp}.${payload}`)
    .digest('hex');
  return `t=${timestamp},v1=${validSignature},v1=${'0'.repeat(64)}`;
}

function stripeRequest(payload: string, signature = signPayload(payload)) {
  return new NextRequest('http://localhost/api/webhooks/stripe', {
    method: 'POST',
    headers: { 'stripe-signature': signature },
    body: payload,
  });
}

async function resetBookingData() {
  await db.delete(schema.stripeEvents);
  await db.delete(schema.bookingReminders);
  await db.delete(schema.bookingNotes);
  await db.delete(schema.bookings);
  await db.delete(schema.bookingSlots);
  await db.delete(schema.bookingBlockedDates);
  await db.delete(schema.bookingAvailabilityRules);
  await db.delete(schema.bookingServices);
}

async function seedPendingBooking() {
  await db.insert(schema.bookingServices).values({
    id: 'svc-route',
    slug: 'route-paid-session',
    name: 'Route paid session',
    description: 'A paid booking service for webhook route tests.',
    durationMinutes: 60,
    priceCents: 15000,
    bufferMinutes: 15,
    leadTimeHours: 0,
    category: 'consulting',
    active: true,
    sortOrder: 1,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.bookingSlots).values({
    id: 'slot-route-paid',
    serviceId: 'svc-route',
    date: '2026-05-13',
    startsAt: '2026-05-13T10:00:00.000Z',
    endsAt: '2026-05-13T11:00:00.000Z',
    localTime: '10:00',
    timezone: 'Europe/London',
    status: 'held',
    room: 'Webhook Room',
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.bookings).values({
    id: 'bk_route-paid',
    userId: null,
    serviceId: 'svc-route',
    slotId: 'slot-route-paid',
    customerName: 'Buyer Example',
    customerEmail: 'buyer@example.com',
    customerPhone: null,
    startsAt: '2026-05-13T10:00:00.000Z',
    endsAt: '2026-05-13T11:00:00.000Z',
    timezone: 'Europe/London',
    status: 'pending',
    paymentStatus: 'pending',
    paymentMode: 'checkout',
    amountDueCents: 15000,
    amountPaidCents: 0,
    stripeCheckoutSessionId: 'cs_route_paid',
    stripePaymentIntentId: null,
    refundStatus: 'none',
    refundedAt: null,
    customerNotes: null,
    cancellationReason: null,
    createdAt: now,
    updatedAt: now,
  });
}

function checkoutCompletedEvent(eventId = 'evt_route_paid') {
  return JSON.stringify({
    id: eventId,
    type: 'checkout.session.completed',
    data: {
      object: {
        id: 'cs_route_paid',
        payment_status: 'paid',
        payment_intent: 'pi_route_paid',
        metadata: { bookingId: 'bk_route-paid' },
      },
    },
  });
}

describe('booking Stripe webhook route', () => {
  beforeEach(async () => {
    process.env.BOOKING_DB_TEST = 'true';
    vi.useFakeTimers();
    vi.setSystemTime(new Date(now));
    await resetBookingData();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('rejects missing and invalid Stripe signatures', async () => {
    const payload = checkoutCompletedEvent('evt_bad_signature');
    const missing = await POST(new NextRequest('http://localhost/api/webhooks/stripe', {
      method: 'POST',
      body: payload,
    }));
    const invalid = await POST(stripeRequest(payload, `t=${Math.floor(Date.now() / 1000)},v1=${'f'.repeat(64)}`));

    expect(missing.status).toBe(400);
    expect(invalid.status).toBe(400);
  });

  it('accepts any valid v1 signature and records paid bookings once per Stripe event', async () => {
    await seedPendingBooking();
    const payload = checkoutCompletedEvent();

    const firstResponse = await POST(stripeRequest(payload));
    const secondResponse = await POST(stripeRequest(payload));

    expect(firstResponse.status).toBe(200);
    expect(secondResponse.status).toBe(200);

    const [booking] = await db
      .select()
      .from(schema.bookings)
      .where(eq(schema.bookings.id, 'bk_route-paid'))
      .limit(1);
    expect(booking).toMatchObject({
      status: 'confirmed',
      paymentStatus: 'paid',
      amountPaidCents: 15000,
      stripePaymentIntentId: 'pi_route_paid',
    });

    const [slot] = await db
      .select()
      .from(schema.bookingSlots)
      .where(eq(schema.bookingSlots.id, 'slot-route-paid'))
      .limit(1);
    expect(slot).toMatchObject({ status: 'booked' });

    expect(await db.select().from(schema.stripeEvents)).toHaveLength(1);
  });
});
