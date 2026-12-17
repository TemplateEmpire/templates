// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { PGlite } from '@electric-sql/pglite';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

vi.hoisted(() => {
  process.env.BOOKING_DB_TEST = 'true';
  process.env.STRIPE_SECRET_KEY = 'sk_test_booking_payments';
  process.env.STRIPE_WEBHOOK_SECRET = 'whsec_booking_payments';
  process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';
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
  await db.delete(schema.stripeEvents);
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
    id: 'svc-paid',
    slug: 'paid-session',
    name: 'Paid session',
    description: 'A paid booking service for Checkout tests.',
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
}

async function seedSlot(id: string, startsAt = '2026-05-13T10:00:00.000Z') {
  const startDate = new Date(startsAt);
  const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);
  await db.insert(schema.bookingSlots).values({
    id,
    serviceId: 'svc-paid',
    date: startsAt.slice(0, 10),
    startsAt,
    endsAt: endDate.toISOString(),
    localTime: '10:00',
    timezone: 'Europe/London',
    status: 'available',
    room: `Room ${id}`,
    createdAt: now,
    updatedAt: now,
  });
}

async function getBooking(id: string) {
  const [booking] = await db
    .select()
    .from(schema.bookings)
    .where(eq(schema.bookings.id, id))
    .limit(1);
  return booking;
}

async function getSlot(id: string) {
  const [slot] = await db
    .select()
    .from(schema.bookingSlots)
    .where(eq(schema.bookingSlots.id, id))
    .limit(1);
  return slot;
}

describe('Lite booking payment posture', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(async () => {
    process.env.BOOKING_DB_TEST = 'true';
    vi.useFakeTimers();
    vi.setSystemTime(new Date(now));
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
    await resetBookingData();
    await seedPaidService();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('creates paid services as manual unpaid bookings in Lite', async () => {
    await seedSlot('slot-paid-lite');

    const booking = await createBooking({
      serviceSlug: 'paid-session',
      slotId: 'slot-paid-lite',
      customer: { name: 'Buyer Example', email: 'buyer@example.com', timezone: 'Europe/London' },
    });

    expect(booking).toMatchObject({
      status: 'confirmed',
      paymentStatus: 'unpaid',
      paymentMode: 'manual',
    });
    expect(booking.checkoutUrl).toBeUndefined();
    expect(fetchMock).not.toHaveBeenCalled();

    const storedBooking = await getBooking(booking.id);
    expect(storedBooking).toMatchObject({
      status: 'confirmed',
      paymentStatus: 'unpaid',
      paymentMode: 'manual',
      stripeCheckoutSessionId: null,
      amountDueCents: 12500,
      amountPaidCents: 0,
    });

    expect(await getSlot('slot-paid-lite')).toMatchObject({ status: 'booked' });

    const reminders = await db
      .select()
      .from(schema.bookingReminders)
      .where(eq(schema.bookingReminders.bookingId, booking.id));
    expect(reminders.map((reminder) => reminder.reminderType)).toEqual([
      'customer.confirmation',
      'provider.new_booking',
      'customer.reminder',
    ]);
  });

});
