// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { PGlite } from '@electric-sql/pglite';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const schemaMod = await import('@/lib/db/schema');
  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, { migrationsFolder: './src/lib/db/migrations' });
  return { db: testDb };
});

import { db } from '@/lib/db';
import { eventBus } from '@/lib/events/bus';
import {
  bookingAvailabilityChannel,
  blockBookingDate,
  createBookingService,
  createBookingSlot,
  createBooking,
  listCustomerBookings,
  processDueBookingReminders,
  upsertAvailabilityRule,
  updateBookingService,
  updateBookingStatus,
  validateSlot,
} from '@/lib/booking/service';

const now = '2026-05-12T10:00:00.000Z';

async function resetBookingData() {
  await db.delete(schema.bookingReminders);
  await db.delete(schema.bookingNotes);
  await db.delete(schema.bookings);
  await db.delete(schema.bookingSlots);
  await db.delete(schema.bookingBlockedDates);
  await db.delete(schema.bookingAvailabilityRules);
  await db.delete(schema.bookingServices);
  await db.delete(schema.users);
}

async function seedUser() {
  await db.insert(schema.users).values({
    id: 'user-booking-1',
    email: 'buyer@example.com',
    emailVerified: true,
    passwordHash: 'hash',
    name: 'Buyer Example',
    bio: null,
    avatarUrl: null,
    role: 'user',
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    failedLoginCount: 0,
    lockedUntil: null,
  });
}

async function seedService() {
  await db.insert(schema.bookingServices).values({
    id: 'svc-strategy',
    slug: 'strategy-session',
    name: 'Strategy session',
    description: 'A booking service with lead-time and reminder requirements.',
    durationMinutes: 60,
    priceCents: 15000,
    bufferMinutes: 15,
    leadTimeHours: 6,
    category: 'consulting',
    active: true,
    sortOrder: 1,
    createdAt: now,
    updatedAt: now,
  });
}

async function seedSlot(id: string, startsAt: string, status = 'available') {
  const startDate = new Date(startsAt);
  const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);
  await db.insert(schema.bookingSlots).values({
    id,
    serviceId: 'svc-strategy',
    date: startsAt.slice(0, 10),
    startsAt,
    endsAt: endDate.toISOString(),
    localTime: '10:00',
    timezone: 'Europe/London',
    status,
    room: `Room ${id}`,
    createdAt: now,
    updatedAt: now,
  });
}

describe('booking workflow persistence', () => {
  beforeEach(async () => {
    process.env.BOOKING_DB_TEST = 'true';
    vi.useFakeTimers();
    vi.setSystemTime(new Date(now));
    await resetBookingData();
    await seedUser();
    await seedService();
  });

  afterEach(() => {
    vi.useRealTimers();
    delete process.env.BOOKING_DB_TEST;
  });

  it('enforces service lead time before accepting a slot', async () => {
    await seedSlot('slot-soon', '2026-05-12T13:00:00.000Z');

    await expect(validateSlot('strategy-session', 'slot-soon')).resolves.toMatchObject({
      ok: false,
      code: 'LEAD_TIME_REQUIRED',
    });
  });

  it('links signed-in customer bookings and queues customer plus provider notifications', async () => {
    await seedSlot('slot-later', '2026-05-13T10:00:00.000Z');

    const booking = await createBooking(
      {
        serviceSlug: 'strategy-session',
        slotId: 'slot-later',
        customer: { name: 'Buyer Example', email: 'buyer@example.com', timezone: 'Europe/London' },
        notes: 'Please send an agenda.',
      },
      { userId: 'user-booking-1' },
    );

    expect(booking.confirmation.emailsQueued).toEqual([
      'customer.confirmation',
      'provider.new_booking',
      'customer.reminder',
    ]);

    const [storedBooking] = await db
      .select()
      .from(schema.bookings)
      .where(eq(schema.bookings.id, booking.id));
    expect(storedBooking?.userId).toBe('user-booking-1');

    const reminders = await db
      .select()
      .from(schema.bookingReminders)
      .where(eq(schema.bookingReminders.bookingId, booking.id));
    expect(reminders.map((reminder) => reminder.reminderType).sort()).toEqual([
      'customer.confirmation',
      'customer.reminder',
      'provider.new_booking',
    ]);
  });

  it('returns only the signed-in customer booking history', async () => {
    await seedSlot('slot-user', '2026-05-13T10:00:00.000Z');
    await seedSlot('slot-other', '2026-05-14T10:00:00.000Z');

    const ownBooking = await createBooking(
      {
        serviceSlug: 'strategy-session',
        slotId: 'slot-user',
        customer: { name: 'Buyer Example', email: 'buyer@example.com', timezone: 'Europe/London' },
      },
      { userId: 'user-booking-1' },
    );
    await createBooking({
      serviceSlug: 'strategy-session',
      slotId: 'slot-other',
      customer: { name: 'Other Buyer', email: 'other@example.com', timezone: 'Europe/London' },
    });

    const bookings = await listCustomerBookings({ userId: 'user-booking-1' });

    expect(bookings.map((booking) => booking.id)).toEqual([ownBooking.id]);
  });

  it('supports admin status transitions with operator notes', async () => {
    await seedSlot('slot-complete', '2026-05-13T10:00:00.000Z');
    const booking = await createBooking({
      serviceSlug: 'strategy-session',
      slotId: 'slot-complete',
      customer: { name: 'Buyer Example', email: 'buyer@example.com', timezone: 'Europe/London' },
    });

    const updated = await updateBookingStatus(booking.id, {
      status: 'completed',
      note: 'Session completed and notes sent.',
      userId: 'user-booking-1',
    });

    expect(updated?.status).toBe('completed');
    expect(updated?.notes).toContain('Session completed and notes sent.');
  });

  it('sends due booking reminders and marks them sent', async () => {
    await seedSlot('slot-reminders', '2026-05-14T10:00:00.000Z');
    const booking = await createBooking({
      serviceSlug: 'strategy-session',
      slotId: 'slot-reminders',
      customer: { name: 'Buyer Example', email: 'buyer@example.com', timezone: 'Europe/London' },
    });
    const sent: string[] = [];

    const result = await processDueBookingReminders({
      now,
      send: async (email) => {
        sent.push(`${email.to}:${email.subject}`);
      },
    });

    expect(result).toEqual({ processed: 2, failed: 0 });
    expect(sent).toEqual([
      'buyer@example.com:Booking confirmed: Strategy session',
      'support@example.com:New booking: Strategy session',
    ]);

    const reminders = await db
      .select()
      .from(schema.bookingReminders)
      .where(eq(schema.bookingReminders.bookingId, booking.id));
    const sentReminderTypes = reminders
      .filter((reminder) => reminder.status === 'sent')
      .map((reminder) => reminder.reminderType)
      .sort();
    expect(sentReminderTypes).toEqual(['customer.confirmation', 'provider.new_booking']);
  });

  it('lets admins manage services, weekly schedules, slots, and blocked dates', async () => {
    const service = await createBookingService({
      slug: 'vip-consultation',
      name: 'VIP consultation',
      description: 'A premium booking type created through the admin workflow.',
      durationMinutes: 90,
      priceCents: 25000,
      bufferMinutes: 20,
      leadTimeHours: 12,
      category: 'consultation',
      active: true,
      sortOrder: 3,
    });

    const updated = await updateBookingService(service.id, {
      priceCents: 27500,
      bufferMinutes: 30,
    });
    expect(updated.formattedPrice).toBe('£275');
    expect(updated.bufferMinutes).toBe(30);

    const rule = await upsertAvailabilityRule({
      serviceId: service.id,
      weekday: 5,
      startsMinute: 9 * 60,
      endsMinute: 17 * 60,
      timezone: 'Europe/London',
      maxBookings: 4,
      active: true,
    });
    expect(rule.maxBookings).toBe(4);

    const slot = await createBookingSlot({
      serviceId: service.id,
      startsAt: '2026-05-15T09:00:00.000Z',
      endsAt: '2026-05-15T10:30:00.000Z',
      localTime: '10:00',
      timezone: 'Europe/London',
      room: 'VIP Room',
    });
    expect((await validateSlot('vip-consultation', slot.id)).ok).toBe(true);

    await blockBookingDate({
      serviceId: service.id,
      date: '2026-05-15',
      reason: 'Team away day',
    });
    expect(await validateSlot('vip-consultation', slot.id)).toMatchObject({
      ok: false,
      code: 'SLOT_UNAVAILABLE',
    });
  });

  it('publishes live availability events when slot state changes', async () => {
    await seedSlot('slot-live', '2026-05-13T10:00:00.000Z');
    const events: Array<{ type: string; slotId?: string; serviceSlug?: string }> = [];
    const unsubscribe = eventBus.subscribe(
      bookingAvailabilityChannel('strategy-session'),
      (event: { type: string; slotId?: string; serviceSlug?: string }) => events.push(event),
    );

    try {
      await createBooking({
        serviceSlug: 'strategy-session',
        slotId: 'slot-live',
        customer: { name: 'Buyer Example', email: 'buyer@example.com', timezone: 'Europe/London' },
      });
    } finally {
      unsubscribe();
    }

    expect(events).toContainEqual(expect.objectContaining({
      type: 'slot.booked',
      slotId: 'slot-live',
      serviceSlug: 'strategy-session',
    }));
  });
});
