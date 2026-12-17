export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
export type BookingPaymentStatus = 'not_required' | 'pending' | 'unpaid' | 'paid' | 'failed' | 'refunded';
export type BookingPaymentMode = 'none' | 'checkout' | 'manual';

export interface BookingService {
  id: string;
  slug: string;
  name: string;
  description: string;
  durationMinutes: number;
  priceCents: number;
  bufferMinutes: number;
  leadTimeHours: number;
  category: 'consultation' | 'implementation' | 'care';
}

export interface AvailabilityDay {
  date: string;
  label: string;
  weekday: string;
  blocked: boolean;
  timezone: string;
  slots: BookingSlot[];
}

export interface BookingSlot {
  id: string;
  startsAt: string;
  localTime: string;
  serviceSlug: string;
  status: 'available' | 'held' | 'booked' | 'blocked';
  room: string;
}

export interface DemoBooking {
  id: string;
  serviceSlug: string;
  customerName: string;
  customerEmail: string;
  startsAt: string;
  timezone: string;
  status: BookingStatus;
  paymentStatus?: BookingPaymentStatus;
  paymentMode?: BookingPaymentMode;
  amountDueCents?: number;
  amountPaidCents?: number;
  refundStatus?: 'none' | 'requested' | 'refunded' | 'failed';
  notes: string[];
  createdAt: string;
}

export const BOOKING_TIMEZONE = 'Europe/London';
export const CANCELLATION_NOTICE_HOURS = 24;
export const MAX_BOOKINGS_PER_DAY = 8;
const DAY_MS = 24 * 60 * 60 * 1000;

export const bookingServices: BookingService[] = [
  {
    id: 'svc_discovery',
    slug: 'discovery-call',
    name: 'Discovery call',
    description: 'Thirty minutes to talk through what you need and whether we can help.',
    durationMinutes: 30,
    priceCents: 0,
    bufferMinutes: 15,
    leadTimeHours: 2,
    category: 'consultation',
  },
  {
    id: 'svc_strategy',
    slug: 'strategy-session',
    name: 'Strategy session',
    description: 'An hour to agree the plan, the scope and who does what next.',
    durationMinutes: 60,
    priceCents: 7500,
    bufferMinutes: 20,
    leadTimeHours: 6,
    category: 'implementation',
  },
  {
    id: 'svc_review',
    slug: 'account-review',
    name: 'Account review',
    description: 'A quarterly look at what is working and what to change next.',
    durationMinutes: 45,
    priceCents: 4900,
    bufferMinutes: 15,
    leadTimeHours: 4,
    category: 'care',
  },
];

function addDaysFromUtcToday(offsetDays: number): Date {
  const now = new Date();
  return new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + offsetDays,
  ));
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function slotDate(date: Date, hour: number, minute: number): string {
  const startsAt = new Date(date.getTime());
  startsAt.setUTCHours(hour, minute, 0, 0);
  return startsAt.toISOString();
}

function slotId(date: Date, time: string): string {
  return `slot_${isoDate(date).replace(/-/g, '')}_${time.replace(':', '')}`;
}

function dayLabel(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(date);
}

function weekdayLabel(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(date);
}

function bookingDay(offsetDays: number, blocked: boolean, slots: Array<Omit<BookingSlot, 'id' | 'startsAt'>>): AvailabilityDay {
  const date = addDaysFromUtcToday(offsetDays);

  return {
    date: isoDate(date),
    label: dayLabel(date),
    weekday: weekdayLabel(date),
    blocked,
    timezone: BOOKING_TIMEZONE,
    slots: slots.map((slot) => {
      const [hour = 9, minute = 0] = slot.localTime.split(':').map(Number);
      return {
        ...slot,
        id: slotId(date, slot.localTime),
        startsAt: slotDate(date, hour, minute),
      };
    }),
  };
}

function requireSlot(dayIndex: number, slotIndex: number): BookingSlot {
  const slot = availability[dayIndex]?.slots[slotIndex];
  if (!slot) {
    throw new Error(`Missing demo booking slot ${dayIndex}:${slotIndex}`);
  }
  return slot;
}

export const availability: AvailabilityDay[] = [
  bookingDay(2, false, [
    { localTime: '09:00', serviceSlug: 'discovery-call', status: 'booked', room: 'Room A' },
    { localTime: '10:30', serviceSlug: 'discovery-call', status: 'available', room: 'Room A' },
    { localTime: '13:00', serviceSlug: 'strategy-session', status: 'available', room: 'Room B' },
    { localTime: '15:30', serviceSlug: 'account-review', status: 'held', room: 'Room A' },
  ]),
  bookingDay(3, false, [
    { localTime: '09:00', serviceSlug: 'discovery-call', status: 'available', room: 'Room A' },
    { localTime: '11:00', serviceSlug: 'strategy-session', status: 'available', room: 'Room B' },
    { localTime: '14:30', serviceSlug: 'account-review', status: 'available', room: 'Room A' },
  ]),
  bookingDay(4, true, [
    { localTime: '10:00', serviceSlug: 'discovery-call', status: 'blocked', room: 'Holiday' },
  ]),
  bookingDay(5, false, [
    { localTime: '09:30', serviceSlug: 'discovery-call', status: 'available', room: 'Room A' },
    { localTime: '12:00', serviceSlug: 'strategy-session', status: 'available', room: 'Room B' },
    { localTime: '16:00', serviceSlug: 'account-review', status: 'booked', room: 'Room A' },
  ]),
];

const bookedDiscoverySlot = requireSlot(0, 0);
const pendingReviewSlot = requireSlot(3, 2);

export const demoBookings: DemoBooking[] = [
  {
    id: 'bk_demo_1001',
    serviceSlug: 'discovery-call',
    customerName: 'Maya Chen',
    customerEmail: 'maya@example.com',
    startsAt: bookedDiscoverySlot.startsAt,
    timezone: BOOKING_TIMEZONE,
    status: 'confirmed',
    notes: ['Asked for onboarding checklist before call.'],
    createdAt: new Date(Date.now() - 5 * DAY_MS).toISOString(),
  },
  {
    id: 'bk_demo_1002',
    serviceSlug: 'account-review',
    customerName: 'Jon Bell',
    customerEmail: 'jon@example.com',
    startsAt: pendingReviewSlot.startsAt,
    timezone: BOOKING_TIMEZONE,
    status: 'pending',
    notes: [],
    createdAt: new Date(Date.now() - 4 * DAY_MS).toISOString(),
  },
];

export function formatPrice(cents: number): string {
  if (cents === 0) return 'Free';
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    maximumFractionDigits: 0,
  }).format(cents / 100);
}
