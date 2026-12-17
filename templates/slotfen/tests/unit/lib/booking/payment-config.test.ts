// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { PGlite } from '@electric-sql/pglite';
import * as schema from '@/lib/db/schema';

vi.hoisted(() => {
  process.env.BOOKING_DB_TEST = 'true';
  process.env.ENABLE_BOOKING_PAYMENTS = 'true';
  process.env.STRIPE_SECRET_KEY = 'sk_test_booking_payments';
  process.env.STRIPE_WEBHOOK_SECRET = '';
  process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';
});

vi.mock('@/lib/site-config', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/site-config')>();
  return {
    SITE_CONFIG: {
      ...actual.SITE_CONFIG,
      commerce: {
        ...actual.SITE_CONFIG.commerce,
        enabled: true,
        mode: 'payment',
      },
    },
  };
});

vi.mock('@/lib/db', async () => {
  const schemaMod = await import('@/lib/db/schema');
  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, { migrationsFolder: './src/lib/db/migrations' });
  return { db: testDb };
});

import { db } from '@/lib/db';
import { createBooking } from '@/lib/booking/service';

const now = '2026-05-12T10:00:00.000Z';

async function resetBookingData() {
  await db.delete(schema.bookingReminders);
  await db.delete(schema.bookingNotes);
  await db.delete(schema.bookings);
  await db.delete(schema.bookingSlots);
  await db.delete(schema.bookingBlockedDates);
  await db.delete(schema.bookingAvailabilityRules);
  await db.delete(schema.bookingServices);
}

async function seedPaidService() {
  await db.insert(schema.bookingServices).values({
    id: 'svc-paid-config',
    slug: 'paid-config-session',
    name: 'Paid config session',
    description: 'A paid booking service for config tests.',
    durationMinutes: 60,
    priceCents: 12500,
    bufferMinutes: 15,
    leadTimeHours: 0,
    category: 'consulting',
    active: true,
    sortOrder: 1,
    createdAt: now,
    updatedAt: now,
  });

  await db.insert(schema.bookingSlots).values({
    id: 'slot-paid-config',
    serviceId: 'svc-paid-config',
    date: '2026-05-13',
    startsAt: '2026-05-13T10:00:00.000Z',
    endsAt: '2026-05-13T11:00:00.000Z',
    localTime: '10:00',
    timezone: 'Europe/London',
    status: 'available',
    room: 'Room config',
    createdAt: now,
    updatedAt: now,
  });
}

describe('booking payment configuration', () => {
  beforeEach(async () => {
    vi.stubGlobal('fetch', vi.fn());
    await resetBookingData();
    await seedPaidService();
  });

  it('requires a Stripe webhook secret when paid booking checkout is enabled', async () => {
    await expect(createBooking({
      serviceSlug: 'paid-config-session',
      slotId: 'slot-paid-config',
      customer: { name: 'Buyer Example', email: 'buyer@example.com', timezone: 'Europe/London' },
    })).rejects.toMatchObject({
      code: 'STRIPE_CONFIG_ERROR',
      statusCode: 500,
    });
    expect(fetch).not.toHaveBeenCalled();
  });
});
