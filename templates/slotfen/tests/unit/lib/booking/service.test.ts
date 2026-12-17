import { describe, expect, it } from 'vitest';
import {
  cancelBooking,
  createBooking,
  exportBookingsCsv,
  getAvailableSlots,
  getBookingAnalytics,
  listAvailability,
  listBookings,
  listServices,
  rescheduleBooking,
  validateSlot,
} from '@/lib/booking/service';
import { demoBookings } from '@/lib/booking/catalog';

describe('booking service', () => {
  it('lists services with display pricing and filters available slots', async () => {
    expect((await listServices()).map((service) => service.slug)).toEqual([
      'discovery-call',
      'strategy-session',
      'account-review',
    ]);
    expect((await getAvailableSlots('discovery-call')).map((slot) => slot.localTime)).toEqual([
      '10:30',
      '09:00',
      '09:30',
    ]);
  });

  it('validates service-slot matches and blocked days', async () => {
    const discoverySlot = (await getAvailableSlots('discovery-call'))[0]!;
    const blockedSlot = (await listAvailability('discovery-call'))
      .flatMap((day) => day.slots)
      .find((slot) => slot.status === 'blocked')!;

    expect((await validateSlot('discovery-call', discoverySlot.id)).ok).toBe(true);
    expect(await validateSlot('strategy-session', discoverySlot.id)).toMatchObject({
      ok: false,
      code: 'SERVICE_SLOT_MISMATCH',
    });
    expect(await validateSlot('discovery-call', blockedSlot.id)).toMatchObject({
      ok: false,
      code: 'SLOT_UNAVAILABLE',
    });
  });

  it('creates bookings with confirmation metadata', async () => {
    const slot = (await getAvailableSlots('discovery-call')).find((item) => item.localTime === '09:00')!;
    const booking = await createBooking({
      serviceSlug: 'discovery-call',
      slotId: slot.id,
      customer: { name: 'Buyer Example', email: 'buyer@example.com', timezone: 'Europe/London' },
      notes: 'Send preparation notes.',
    });

    expect(booking.id).toMatch(/^bk_/);
    expect(booking.managementToken).toEqual(expect.any(String));
    expect(booking.managementUrl).toContain(`/book/${booking.id}?token=`);
    expect(booking.status).toBe('confirmed');
    expect(booking.confirmation.emailsQueued).toContain('customer.reminder');
  });

  it('keeps static demo bookings safely future-dated for reschedule tests', () => {
    const startsAt = Date.parse(demoBookings.find((booking) => booking.id === 'bk_demo_1001')!.startsAt);
    expect(startsAt).toBeGreaterThan(Date.now() + 24 * 60 * 60 * 1000);
  });

  it('supports admin analytics, CSV export, cancellation, and rescheduling', async () => {
    const rescheduleSlot = (await getAvailableSlots('discovery-call')).find((item) => item.localTime === '09:00')!;
    expect(await listAvailability()).toHaveLength(4);
    expect(await listBookings()).toHaveLength(2);
    expect(await getBookingAnalytics()).toMatchObject({ capacityUsed: 68, remindersQueued: 4 });
    expect(await exportBookingsCsv()).toContain('customer_email');
    expect((await cancelBooking('bk_demo_1001', { reason: 'No longer needed' }))?.emailsQueued).toContain('customer.cancellation');
    expect((await rescheduleBooking('bk_demo_1001', { slotId: rescheduleSlot.id }))?.startsAt).toBe(rescheduleSlot.startsAt);
  });
});
