import { createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { and, asc, count, desc, eq, gte, inArray, lt, lte, ne, or } from 'drizzle-orm';
import { z } from 'zod';
import { db, type AppDatabase } from '@/lib/db';
import * as schema from '@/lib/db/schema';
import { sendEmail } from '@/lib/email';
import { env } from '@/lib/env';
import { eventBus } from '@/lib/events/bus';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';
import {
  availability,
  bookingServices,
  CANCELLATION_NOTICE_HOURS,
  demoBookings,
  formatPrice,
  MAX_BOOKINGS_PER_DAY,
  type AvailabilityDay,
  type BookingPaymentMode,
  type BookingPaymentStatus,
  type BookingService,
  type BookingSlot,
  type DemoBooking,
} from './catalog';

const localBookingManagementSecret = randomBytes(32).toString('base64url');

export const bookingCustomerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.email(),
  phone: z.string().max(40).optional(),
  timezone: z.string().min(3).default('Europe/London'),
});

export const createBookingSchema = z.object({
  serviceSlug: z.string().min(1),
  slotId: z.string().min(1),
  customer: bookingCustomerSchema,
  notes: z.string().max(1000).optional(),
});

export const rescheduleBookingSchema = z.object({
  slotId: z.string().min(1),
});

export const cancelBookingSchema = z.object({
  reason: z.string().max(500).optional(),
});

export const adminNoteSchema = z.object({
  bookingId: z.string().min(1),
  note: z.string().min(1).max(500),
});

export const customerBookingsQuerySchema = z.object({
  userId: z.string().min(1).optional(),
  email: z.email().optional(),
}).refine((value) => Boolean(value.userId || value.email), {
  message: 'Provide userId or email to list customer bookings.',
});

export const adminBookingStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'completed', 'cancelled', 'no_show']),
  note: z.string().min(1).max(500).optional(),
  userId: z.string().min(1).nullable().optional(),
});

export const adminBookingServiceSchema = z.object({
  slug: z.string().min(2).max(120),
  name: z.string().min(2).max(160),
  description: z.string().min(10),
  durationMinutes: z.number().int().min(5).max(480),
  priceCents: z.number().int().min(0),
  bufferMinutes: z.number().int().min(0).max(240),
  leadTimeHours: z.number().int().min(0).max(720),
  category: z.string().min(2).max(40),
  active: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export const adminBookingServiceUpdateSchema = adminBookingServiceSchema.partial();

export const availabilityRuleSchema = z.object({
  serviceId: z.string().min(1),
  weekday: z.number().int().min(0).max(6),
  startsMinute: z.number().int().min(0).max(1439),
  endsMinute: z.number().int().min(1).max(1440),
  timezone: z.string().min(3).max(80),
  maxBookings: z.number().int().min(1).max(100).default(8),
  active: z.boolean().default(true),
}).refine((value) => value.endsMinute > value.startsMinute, {
  message: 'endsMinute must be after startsMinute',
  path: ['endsMinute'],
});

export const bookingSlotAdminSchema = z.object({
  serviceId: z.string().min(1),
  startsAt: z.iso.datetime(),
  endsAt: z.iso.datetime(),
  localTime: z.string().min(4).max(10),
  timezone: z.string().min(3).max(80),
  room: z.string().min(1).max(120),
  status: z.enum(['available', 'held', 'booked', 'blocked']).default('available'),
});

export const blockedDateSchema = z.object({
  serviceId: z.string().min(1).nullable().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().min(2).max(500),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

type BookingServiceRow = typeof schema.bookingServices.$inferSelect;
type BookingSlotRow = typeof schema.bookingSlots.$inferSelect;
type BookingRow = typeof schema.bookings.$inferSelect;

function dateKey(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    day: '2-digit',
    month: '2-digit',
    timeZone,
    year: 'numeric',
  }).formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

function zonedDateAtMinute(date: string, minuteOfDay: number, timeZone: string): Date {
  const [year = 1970, month = 1, day = 1] = date.split('-').map(Number);
  const hour = Math.floor(minuteOfDay / 60);
  const minute = minuteOfDay % 60;
  const targetUtc = Date.UTC(year, month - 1, day, hour, minute);
  const assumedUtc = new Date(targetUtc);
  const parts = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    month: '2-digit',
    timeZone,
    year: 'numeric',
  }).formatToParts(assumedUtc);
  const part = (type: string) => Number(parts.find((item) => item.type === type)?.value ?? 0);
  const renderedUtc = Date.UTC(part('year'), part('month') - 1, part('day'), part('hour'), part('minute'));
  return new Date(targetUtc - (renderedUtc - assumedUtc.getTime()));
}

function localTimeFromMinute(minuteOfDay: number): string {
  const hour = Math.floor(minuteOfDay / 60);
  const minute = minuteOfDay % 60;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

async function materializeAvailabilityRuleSlots(rule: typeof schema.bookingAvailabilityRules.$inferSelect) {
  const [service] = await db
    .select()
    .from(schema.bookingServices)
    .where(eq(schema.bookingServices.id, rule.serviceId))
    .limit(1);
  if (!service || !rule.active) return;

  const horizonDays = 28;
  const today = new Date();
  const rows: Array<typeof schema.bookingSlots.$inferInsert> = [];
  const now = new Date().toISOString();

  for (let offset = 0; offset < horizonDays; offset += 1) {
    const probe = new Date(today);
    probe.setUTCDate(today.getUTCDate() + offset);
    const date = dateKey(probe, rule.timezone);
    const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
    if (weekday !== rule.weekday) continue;

    const existing = await db
      .select({ localTime: schema.bookingSlots.localTime })
      .from(schema.bookingSlots)
      .where(and(
        eq(schema.bookingSlots.serviceId, rule.serviceId),
        eq(schema.bookingSlots.date, date),
      ));
    const existingTimes = new Set(existing.map((slot) => slot.localTime));
    const increment = Math.max(5, service.durationMinutes + service.bufferMinutes);
    let createdForDay = 0;

    for (
      let startsMinute = rule.startsMinute;
      startsMinute + service.durationMinutes <= rule.endsMinute && createdForDay < rule.maxBookings;
      startsMinute += increment
    ) {
      const localTime = localTimeFromMinute(startsMinute);
      if (existingTimes.has(localTime)) continue;
      const startsAt = zonedDateAtMinute(date, startsMinute, rule.timezone);
      const endsAt = new Date(startsAt.getTime() + service.durationMinutes * 60_000);
      rows.push({
        id: `slot_${randomUUID()}`,
        serviceId: rule.serviceId,
        date,
        startsAt: startsAt.toISOString(),
        endsAt: endsAt.toISOString(),
        localTime,
        timezone: rule.timezone,
        status: 'available',
        room: `${service.name} auto`,
        createdAt: now,
        updatedAt: now,
      });
      createdForDay += 1;
    }
  }

  if (rows.length > 0) {
    await db.insert(schema.bookingSlots).values(rows).onConflictDoNothing();
  }
}
type BookingNoteRow = typeof schema.bookingNotes.$inferSelect;

type ServiceView = BookingService & {
  formattedPrice: string;
};

type BookingView = DemoBooking & {
  customerPhone?: string | null;
  cancellationReason?: string | null;
  service: ServiceView | null;
  paymentStatus: BookingPaymentStatus;
  paymentMode: BookingPaymentMode;
  amountDueCents: number;
  amountPaidCents: number;
  formattedAmountDue: string;
  formattedAmountPaid: string;
  refundStatus: 'none' | 'requested' | 'refunded' | 'failed';
  checkoutUrl?: string | null;
  managementToken?: string;
  managementUrl?: string;
  demo?: boolean;
};

type TransactionCallback = Parameters<AppDatabase['transaction']>[0];
type BookingTransaction = Parameters<TransactionCallback>[0];
type BookingDatabase = AppDatabase | BookingTransaction;

const MUTABLE_BOOKING_STATUSES = ['pending', 'confirmed'] as const;
const OCCUPIED_SLOT_STATUSES = ['held', 'booked'] as const;

function assertBookingCanBeChanged(status: string, action: 'cancelled' | 'rescheduled') {
  if (MUTABLE_BOOKING_STATUSES.includes(status as (typeof MUTABLE_BOOKING_STATUSES)[number])) {
    return;
  }

  throw new AppError(
    'BOOKING_NOT_ACTIVE',
    `Only pending or confirmed bookings can be ${action}.`,
    409,
  );
}

function assertBookingStartsInFuture(startsAt: string, action: 'rescheduled') {
  if (new Date(startsAt).getTime() > Date.now()) return;

  throw new AppError(
    'BOOKING_NOT_ACTIVE',
    `Past bookings cannot be ${action}.`,
    409,
  );
}

type SlotMatch = {
  day: AvailabilityDay;
  slot: BookingSlot;
};

type BookingContext = {
  userId?: string | null;
};

type BookingReminderEmail = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

type ReminderSender = (email: BookingReminderEmail) => Promise<void>;

type ProcessDueBookingRemindersOptions = {
  now?: string;
  limit?: number;
  send?: ReminderSender;
};

export type BookingAvailabilityEvent =
  | {
      type: 'snapshot';
      serviceSlug?: string;
      availability: AvailabilityDay[];
      at: string;
    }
  | {
      type: 'slot.created' | 'slot.booked' | 'slot.released' | 'date.blocked';
      serviceSlug?: string;
      slotId?: string;
      date?: string;
      status?: BookingSlot['status'];
      at: string;
    };

export function bookingAvailabilityChannel(serviceSlug?: string): string {
  return serviceSlug ? `booking:availability:${serviceSlug}` : 'booking:availability';
}

export function publishBookingAvailabilityEvent(event: BookingAvailabilityEvent): void {
  eventBus.publish(bookingAvailabilityChannel(), event);
  if (event.serviceSlug) {
    eventBus.publish(bookingAvailabilityChannel(event.serviceSlug), event);
  }
}

function shouldUseStaticCatalogue(): boolean {
  if (process.env.BOOKING_DB_TEST === 'true') return false;
  return process.env.VITEST === 'true'
    || process.env.NODE_ENV === 'test'
    || process.env.NEXT_PHASE === 'phase-production-build'
    || process.env.npm_lifecycle_event === 'build';
}

function staticServices(): ServiceView[] {
  return bookingServices.map((service) => ({
    ...service,
    formattedPrice: formatPrice(service.priceCents),
  }));
}

function staticAvailability(serviceSlug?: string): AvailabilityDay[] {
  return availability.map((day) => ({
    ...day,
    slots: day.slots.filter((slot) => !serviceSlug || slot.serviceSlug === serviceSlug),
  }));
}

function staticAvailableSlots(serviceSlug?: string): BookingSlot[] {
  return staticAvailability(serviceSlug).flatMap((day) =>
    day.slots.filter((slot) => slot.status === 'available' && !day.blocked),
  );
}

function staticSlot(slotId: string): SlotMatch | null {
  for (const day of availability) {
    const slot = day.slots.find((item) => item.id === slotId);
    if (slot) return { day, slot };
  }
  return null;
}

function staticBooking(id: string): BookingView | null {
  const booking = demoBookings.find((item) => item.id === id);
  const syntheticSlot = booking ? null : staticSlot(`slot_${id.replace(/^bk_/, '')}`);
  if (!booking && !syntheticSlot) return null;

  const serviceSlug = booking?.serviceSlug ?? syntheticSlot!.slot.serviceSlug;
  const service = staticServices().find((item) => item.slug === serviceSlug) ?? null;
  const amountDueCents = service?.priceCents ?? booking?.amountDueCents ?? 0;
  const amountPaidCents = booking?.amountPaidCents ?? (booking?.status === 'confirmed' ? amountDueCents : 0);
  const status = booking?.status ?? 'confirmed';

  return withBookingManagementFields({
    id,
    serviceSlug,
    customerName: booking?.customerName ?? 'Demo Customer',
    customerEmail: booking?.customerEmail ?? 'buyer@example.com',
    startsAt: booking?.startsAt ?? syntheticSlot!.slot.startsAt,
    timezone: booking?.timezone ?? syntheticSlot!.day.timezone,
    status,
    notes: booking?.notes ?? ['Static catalogue confirmation generated without a database.'],
    createdAt: booking?.createdAt ?? new Date().toISOString(),
    paymentStatus: booking?.paymentStatus ?? (amountDueCents > 0 ? (amountPaidCents > 0 ? 'paid' : 'unpaid') : 'not_required'),
    paymentMode: booking?.paymentMode ?? (amountDueCents > 0 ? 'manual' : 'none'),
    amountDueCents,
    amountPaidCents,
    formattedAmountDue: formatPrice(amountDueCents),
    formattedAmountPaid: formatPrice(amountPaidCents),
    refundStatus: booking?.refundStatus ?? 'none',
    service,
  });
}

function bookingStripeCheckoutEnabled(): boolean {
  return SITE_CONFIG.commerce.enabled
    && SITE_CONFIG.commerce.mode === 'payment'
    && env.ENABLE_BOOKING_PAYMENTS;
}

function hasStripeCheckout(): boolean {
  if (!bookingStripeCheckoutEnabled()) return false;
  if (!env.STRIPE_SECRET_KEY || !env.STRIPE_WEBHOOK_SECRET) {
    throw new AppError(
      'STRIPE_CONFIG_ERROR',
      'STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET are required before paid booking checkout can be enabled.',
      500,
    );
  }
  return true;
}

function appUrl(path: string): string {
  return `${env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '')}${path}`;
}

function bookingManagementSecret(): string {
  if (process.env.BOOKING_MANAGEMENT_SECRET) {
    return process.env.BOOKING_MANAGEMENT_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new AppError(
      'BOOKING_SECRET_REQUIRED',
      'BOOKING_MANAGEMENT_SECRET is required in production so customer booking links remain independent of JWT_SECRET rotation.',
      500,
    );
  }
  return env.JWT_SECRET || localBookingManagementSecret;
}

function signBookingManagementToken(id: string, email: string): string {
  return createHmac('sha256', bookingManagementSecret())
    .update(`${id}:${email.trim().toLowerCase()}`)
    .digest('base64url');
}

function verifyBookingManagementToken(booking: BookingView, token?: string | null): boolean {
  if (!token) return false;
  const expected = signBookingManagementToken(booking.id, booking.customerEmail);
  const expectedBuffer = Buffer.from(expected);
  const providedBuffer = Buffer.from(token);
  return expectedBuffer.length === providedBuffer.length
    && timingSafeEqual(expectedBuffer, providedBuffer);
}

function withBookingManagementFields<T extends BookingView>(booking: T): T {
  const managementToken = signBookingManagementToken(booking.id, booking.customerEmail);
  return {
    ...booking,
    managementToken,
    managementUrl: appUrl(`/book/${booking.id}?token=${encodeURIComponent(managementToken)}`),
  };
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function safePaymentStatus(value: string): BookingPaymentStatus {
  if (['not_required', 'pending', 'unpaid', 'paid', 'failed', 'refunded'].includes(value)) {
    return value as BookingPaymentStatus;
  }
  return 'unpaid';
}

function safePaymentMode(value: string): BookingPaymentMode {
  if (['none', 'checkout', 'manual'].includes(value)) return value as BookingPaymentMode;
  return 'manual';
}

function toServiceView(row: BookingServiceRow): ServiceView {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    durationMinutes: row.durationMinutes,
    priceCents: row.priceCents,
    bufferMinutes: row.bufferMinutes,
    leadTimeHours: row.leadTimeHours,
    category: row.category as BookingService['category'],
    formattedPrice: formatPrice(row.priceCents),
  };
}

function dateLabel(date: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00.000Z`));
}

function weekdayLabel(date: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00.000Z`));
}

function dayBounds(date: string): { start: string; end: string } {
  const start = new Date(`${date}T00:00:00.000Z`);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

function toBookingSlot(slot: BookingSlotRow, service: BookingServiceRow): BookingSlot {
  return {
    id: slot.id,
    startsAt: slot.startsAt,
    localTime: slot.localTime,
    serviceSlug: service.slug,
    status: slot.status as BookingSlot['status'],
    room: slot.room,
  };
}

function toBookingView(
  booking: BookingRow,
  service: BookingServiceRow,
  notes: BookingNoteRow[] = [],
): BookingView {
  return withBookingManagementFields({
    id: booking.id,
    serviceSlug: service.slug,
    customerName: booking.customerName,
    customerEmail: booking.customerEmail,
    customerPhone: booking.customerPhone,
    startsAt: booking.startsAt,
    timezone: booking.timezone,
    status: booking.status as DemoBooking['status'],
    notes: [
      ...(booking.customerNotes ? [booking.customerNotes] : []),
      ...notes.map((note) => note.note),
    ],
    createdAt: booking.createdAt,
    cancellationReason: booking.cancellationReason,
    paymentStatus: safePaymentStatus(booking.paymentStatus),
    paymentMode: safePaymentMode(booking.paymentMode),
    amountDueCents: booking.amountDueCents,
    amountPaidCents: booking.amountPaidCents,
    formattedAmountDue: formatPrice(booking.amountDueCents),
    formattedAmountPaid: formatPrice(booking.amountPaidCents),
    refundStatus: booking.refundStatus as BookingView['refundStatus'],
    service: toServiceView(service),
  });
}

function buildReminderEmail(
  reminderType: string,
  booking: BookingRow,
  service: BookingServiceRow,
): BookingReminderEmail {
  const providerEmail = process.env.BOOKING_PROVIDER_EMAIL || SITE_CONFIG.contact.support;
  const serviceName = service.name;
  const bookingTime = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: booking.timezone,
  }).format(new Date(booking.startsAt));

  if (reminderType === 'provider.new_booking') {
    return {
      to: providerEmail,
      subject: `New booking: ${serviceName}`,
      html: `<p>${booking.customerName} booked ${serviceName} for ${bookingTime}.</p>`,
      text: `${booking.customerName} booked ${serviceName} for ${bookingTime}.`,
    };
  }

  if (reminderType === 'customer.reminder') {
    return {
      to: booking.customerEmail,
      subject: `Reminder: ${serviceName}`,
      html: `<p>Your ${serviceName} booking is coming up at ${bookingTime}.</p>`,
      text: `Your ${serviceName} booking is coming up at ${bookingTime}.`,
    };
  }

  if (reminderType === 'customer.receipt') {
    return {
      to: booking.customerEmail,
      subject: `Payment received: ${serviceName}`,
      html: `<p>Payment received. Your ${serviceName} booking is confirmed for ${bookingTime}.</p>`,
      text: `Payment received. Your ${serviceName} booking is confirmed for ${bookingTime}.`,
    };
  }

  if (reminderType === 'customer.cancellation') {
    return {
      to: booking.customerEmail,
      subject: `Booking cancelled: ${serviceName}`,
      html: `<p>Your ${serviceName} booking for ${bookingTime} has been cancelled.</p>`,
      text: `Your ${serviceName} booking for ${bookingTime} has been cancelled.`,
    };
  }

  if (reminderType === 'provider.cancellation') {
    return {
      to: providerEmail,
      subject: `Booking cancelled: ${serviceName}`,
      html: `<p>${booking.customerName}'s ${serviceName} booking for ${bookingTime} was cancelled.</p>`,
      text: `${booking.customerName}'s ${serviceName} booking for ${bookingTime} was cancelled.`,
    };
  }

  return {
    to: booking.customerEmail,
    subject: `Booking confirmed: ${serviceName}`,
    html: `<p>Your ${serviceName} booking is confirmed for ${bookingTime}.</p>`,
    text: `Your ${serviceName} booking is confirmed for ${bookingTime}.`,
  };
}

export async function listServices(): Promise<ServiceView[]> {
  if (shouldUseStaticCatalogue()) return staticServices();

  const rows = await db
    .select()
    .from(schema.bookingServices)
    .where(eq(schema.bookingServices.active, true))
    .orderBy(asc(schema.bookingServices.sortOrder), asc(schema.bookingServices.name));

  return rows.map(toServiceView);
}

export async function getService(slug: string): Promise<ServiceView | null> {
  if (shouldUseStaticCatalogue()) {
    return staticServices().find((service) => service.slug === slug) ?? null;
  }

  const [service] = await db
    .select()
    .from(schema.bookingServices)
    .where(eq(schema.bookingServices.slug, slug))
    .limit(1);

  return service ? toServiceView(service) : null;
}

export async function createBookingService(input: unknown): Promise<ServiceView> {
  const parsed = adminBookingServiceSchema.parse(input);
  if (shouldUseStaticCatalogue()) throw new Error('BOOKING_DB_REQUIRED');

  const now = new Date().toISOString();
  const [service] = await db.insert(schema.bookingServices)
    .values({
      id: `svc_${crypto.randomUUID()}`,
      slug: parsed.slug,
      name: parsed.name,
      description: parsed.description,
      durationMinutes: parsed.durationMinutes,
      priceCents: parsed.priceCents,
      bufferMinutes: parsed.bufferMinutes,
      leadTimeHours: parsed.leadTimeHours,
      category: parsed.category,
      active: parsed.active,
      sortOrder: parsed.sortOrder,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  if (!service) throw new Error('SERVICE_CREATE_FAILED');
  return toServiceView(service);
}

export async function updateBookingService(id: string, input: unknown): Promise<ServiceView> {
  const parsed = adminBookingServiceUpdateSchema.parse(input);
  if (shouldUseStaticCatalogue()) throw new Error('BOOKING_DB_REQUIRED');

  const [service] = await db.update(schema.bookingServices)
    .set({ ...parsed, updatedAt: new Date().toISOString() })
    .where(eq(schema.bookingServices.id, id))
    .returning();

  if (!service) throw new Error('SERVICE_NOT_FOUND');
  return toServiceView(service);
}

export async function upsertAvailabilityRule(input: unknown) {
  const parsed = availabilityRuleSchema.parse(input);
  if (shouldUseStaticCatalogue()) throw new Error('BOOKING_DB_REQUIRED');

  const now = new Date().toISOString();
  const [existing] = await db
    .select()
    .from(schema.bookingAvailabilityRules)
    .where(and(
      eq(schema.bookingAvailabilityRules.serviceId, parsed.serviceId),
      eq(schema.bookingAvailabilityRules.weekday, parsed.weekday),
      eq(schema.bookingAvailabilityRules.timezone, parsed.timezone),
    ))
    .limit(1);

  if (existing) {
    const [updated] = await db.update(schema.bookingAvailabilityRules)
      .set({
        startsMinute: parsed.startsMinute,
        endsMinute: parsed.endsMinute,
        maxBookings: parsed.maxBookings,
        active: parsed.active,
        updatedAt: now,
      })
      .where(eq(schema.bookingAvailabilityRules.id, existing.id))
      .returning();
    if (!updated) throw new Error('AVAILABILITY_UPDATE_FAILED');
    await materializeAvailabilityRuleSlots(updated);
    return updated;
  }

  const [rule] = await db.insert(schema.bookingAvailabilityRules)
    .values({
      id: `rule_${crypto.randomUUID()}`,
      serviceId: parsed.serviceId,
      weekday: parsed.weekday,
      startsMinute: parsed.startsMinute,
      endsMinute: parsed.endsMinute,
      timezone: parsed.timezone,
      maxBookings: parsed.maxBookings,
      active: parsed.active,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  if (!rule) throw new Error('AVAILABILITY_CREATE_FAILED');
  await materializeAvailabilityRuleSlots(rule);
  return rule;
}

export async function createBookingSlot(input: unknown): Promise<BookingSlot> {
  const parsed = bookingSlotAdminSchema.parse(input);
  if (shouldUseStaticCatalogue()) throw new Error('BOOKING_DB_REQUIRED');

  const now = new Date().toISOString();
  const [service] = await db
    .select()
    .from(schema.bookingServices)
    .where(eq(schema.bookingServices.id, parsed.serviceId))
    .limit(1);
  if (!service) throw new Error('SERVICE_NOT_FOUND');

  const [slot] = await db.insert(schema.bookingSlots)
    .values({
      id: `slot_${crypto.randomUUID()}`,
      serviceId: parsed.serviceId,
      date: parsed.startsAt.slice(0, 10),
      startsAt: parsed.startsAt,
      endsAt: parsed.endsAt,
      localTime: parsed.localTime,
      timezone: parsed.timezone,
      status: parsed.status,
      room: parsed.room,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  if (!slot) throw new Error('SLOT_CREATE_FAILED');
  const bookingSlot = toBookingSlot(slot, service);
  publishBookingAvailabilityEvent({
    type: 'slot.created',
    serviceSlug: service.slug,
    slotId: bookingSlot.id,
    status: bookingSlot.status,
    at: now,
  });
  return bookingSlot;
}

export async function blockBookingDate(input: unknown) {
  const parsed = blockedDateSchema.parse(input);
  if (shouldUseStaticCatalogue()) throw new Error('BOOKING_DB_REQUIRED');

  const [blockedDate] = await db.insert(schema.bookingBlockedDates)
    .values({
      id: `block_${crypto.randomUUID()}`,
      serviceId: parsed.serviceId ?? null,
      date: parsed.date,
      reason: parsed.reason,
      createdAt: new Date().toISOString(),
    })
    .returning();

  if (!blockedDate) throw new Error('BLOCKED_DATE_CREATE_FAILED');
  publishBookingAvailabilityEvent({
    type: 'date.blocked',
    date: blockedDate.date,
    at: new Date().toISOString(),
  });
  return blockedDate;
}

export async function listAvailability(serviceSlug?: string): Promise<AvailabilityDay[]> {
  if (shouldUseStaticCatalogue()) return staticAvailability(serviceSlug);

  const slotQuery = db
    .select({ slot: schema.bookingSlots, service: schema.bookingServices })
    .from(schema.bookingSlots)
    .innerJoin(schema.bookingServices, eq(schema.bookingSlots.serviceId, schema.bookingServices.id));

  const rows = serviceSlug
    ? await slotQuery
      .where(eq(schema.bookingServices.slug, serviceSlug))
      .orderBy(asc(schema.bookingSlots.date), asc(schema.bookingSlots.startsAt))
    : await slotQuery.orderBy(asc(schema.bookingSlots.date), asc(schema.bookingSlots.startsAt));

  const blockedRows = await db.select().from(schema.bookingBlockedDates);
  const blockedDates = new Set(blockedRows.map((row) => row.date));
  const days = new Map<string, AvailabilityDay>();

  for (const { slot, service } of rows) {
    const day = days.get(slot.date) ?? {
      date: slot.date,
      label: dateLabel(slot.date),
      weekday: weekdayLabel(slot.date),
      blocked: blockedDates.has(slot.date),
      timezone: slot.timezone,
      slots: [],
    };
    day.slots.push(toBookingSlot(slot, service));
    days.set(slot.date, day);
  }

  return [...days.values()];
}

export async function getAvailableSlots(serviceSlug?: string): Promise<BookingSlot[]> {
  const days = await listAvailability(serviceSlug);
  return days.flatMap((day) =>
    day.slots.filter((slot) => slot.status === 'available' && !day.blocked),
  );
}

export async function getSlot(slotId: string): Promise<SlotMatch | null> {
  if (shouldUseStaticCatalogue()) return staticSlot(slotId);

  const [row] = await db
    .select({ slot: schema.bookingSlots, service: schema.bookingServices })
    .from(schema.bookingSlots)
    .innerJoin(schema.bookingServices, eq(schema.bookingSlots.serviceId, schema.bookingServices.id))
    .where(eq(schema.bookingSlots.id, slotId))
    .limit(1);

  if (!row) return null;

  const blockedRows = await db
    .select()
    .from(schema.bookingBlockedDates)
    .where(eq(schema.bookingBlockedDates.date, row.slot.date))
    .limit(1);

  return {
    day: {
      date: row.slot.date,
      label: dateLabel(row.slot.date),
      weekday: weekdayLabel(row.slot.date),
      blocked: blockedRows.length > 0,
      timezone: row.slot.timezone,
      slots: [toBookingSlot(row.slot, row.service)],
    },
    slot: toBookingSlot(row.slot, row.service),
  };
}

export async function validateSlot(serviceSlug: string, slotId: string) {
  const match = await getSlot(slotId);
  if (!match) {
    return { ok: false, code: 'SLOT_NOT_FOUND', message: 'Slot was not found.' } as const;
  }
  if (match.day.blocked || match.slot.status !== 'available') {
    return { ok: false, code: 'SLOT_UNAVAILABLE', message: 'Slot is no longer available.' } as const;
  }
  if (match.slot.serviceSlug !== serviceSlug) {
    return { ok: false, code: 'SERVICE_SLOT_MISMATCH', message: 'Slot is not valid for this service.' } as const;
  }

  if (shouldUseStaticCatalogue()) {
    const bookingsForDay = demoBookings.filter((booking) => booking.startsAt.startsWith(match.day.date)).length;
    if (bookingsForDay >= MAX_BOOKINGS_PER_DAY) {
      return { ok: false, code: 'DAILY_LIMIT_REACHED', message: 'Maximum bookings reached for this day.' } as const;
    }
    return { ok: true, slot: match.slot, day: match.day } as const;
  }

  const service = await getService(serviceSlug);
  if (service && service.leadTimeHours > 0) {
    const minimumStartMs = Date.now() + (service.leadTimeHours * 3_600_000);
    if (new Date(match.slot.startsAt).getTime() < minimumStartMs) {
      return {
        ok: false,
        code: 'LEAD_TIME_REQUIRED',
        message: `Bookings require at least ${service.leadTimeHours} hours notice.`,
      } as const;
    }
  }

  const { start, end } = dayBounds(match.day.date);
  const [dailyCount] = await db
    .select({ total: count() })
    .from(schema.bookings)
    .where(and(
      gte(schema.bookings.startsAt, start),
      lt(schema.bookings.startsAt, end),
      ne(schema.bookings.status, 'cancelled'),
    ));

  if ((dailyCount?.total ?? 0) >= MAX_BOOKINGS_PER_DAY) {
    return { ok: false, code: 'DAILY_LIMIT_REACHED', message: 'Maximum bookings reached for this day.' } as const;
  }

  return { ok: true, slot: match.slot, day: match.day } as const;
}

type CheckoutSession = {
  id: string;
  url: string;
};

async function createBookingCheckoutSession(booking: BookingView, service: ServiceView): Promise<CheckoutSession> {
  if (!env.STRIPE_SECRET_KEY || !env.STRIPE_WEBHOOK_SECRET) {
    throw new AppError(
      'STRIPE_CONFIG_ERROR',
      'Stripe Checkout is not safely configured for paid bookings.',
      500,
    );
  }

  const params = new URLSearchParams();
  params.set('mode', 'payment');
  const token = booking.managementToken
    ? `&token=${encodeURIComponent(booking.managementToken)}`
    : '';
  params.set('success_url', appUrl(`/book/${booking.id}?payment=success&session_id={CHECKOUT_SESSION_ID}${token}`));
  params.set('cancel_url', appUrl(`/book/${booking.id}?payment=cancelled${token}`));
  params.set('customer_email', booking.customerEmail);
  params.set('client_reference_id', booking.id);
  params.set('metadata[bookingId]', booking.id);
  params.set('line_items[0][quantity]', '1');
  params.set('line_items[0][price_data][currency]', 'gbp');
  params.set('line_items[0][price_data][unit_amount]', String(service.priceCents));
  params.set('line_items[0][price_data][product_data][name]', service.name);
  params.set('line_items[0][price_data][product_data][description]', service.description);

  const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Idempotency-Key': `booking_checkout_${booking.id}`,
    },
    body: params.toString(),
  });

  const payload = await response.json().catch(() => ({})) as Record<string, unknown>;

  if (!response.ok) {
    logger.error(
      { status: response.status, bookingId: booking.id, stripeError: payload },
      'Stripe checkout session creation failed',
    );
    throw new AppError('STRIPE_CHECKOUT_FAILED', 'Could not create the Stripe Checkout session.', 502);
  }

  const id = readString(payload.id);
  const url = readString(payload.url);

  if (!id || !url) {
    logger.error({ bookingId: booking.id, stripePayload: payload }, 'Stripe checkout session response was missing id or url');
    throw new AppError('STRIPE_CHECKOUT_FAILED', 'Stripe Checkout did not return a redirect URL.', 502);
  }

  return { id, url };
}

async function cancelPendingPaymentBooking(bookingId: string, reason: string): Promise<void> {
  const now = new Date().toISOString();
  await db.transaction(async (tx) => {
    const [booking] = await tx
      .select()
      .from(schema.bookings)
      .where(eq(schema.bookings.id, bookingId))
      .limit(1);

    if (!booking || booking.paymentStatus !== 'pending') return;

    await tx
      .update(schema.bookings)
      .set({
        status: 'cancelled',
        paymentStatus: 'failed',
        cancellationReason: reason,
        updatedAt: now,
      })
      .where(eq(schema.bookings.id, bookingId));

    await tx
      .update(schema.bookingSlots)
      .set({ status: 'available', updatedAt: now })
      .where(eq(schema.bookingSlots.id, booking.slotId));
  });
}

export async function createBooking(input: unknown, context: BookingContext = {}) {
  const parsed = createBookingSchema.parse(input);

  if (shouldUseStaticCatalogue()) {
    const service = await getService(parsed.serviceSlug);
    if (!service) throw new Error('SERVICE_NOT_FOUND');
    const slotCheck = await validateSlot(parsed.serviceSlug, parsed.slotId);
    if (!slotCheck.ok) throw new Error(slotCheck.code);

    const booking: DemoBooking = {
      id: `bk_${parsed.slotId.replace(/^slot_/, '')}`,
      serviceSlug: parsed.serviceSlug,
      customerName: parsed.customer.name,
      customerEmail: parsed.customer.email,
      startsAt: slotCheck.slot.startsAt,
      timezone: parsed.customer.timezone,
      status: 'confirmed',
      paymentStatus: service.priceCents > 0 ? 'unpaid' : 'not_required',
      paymentMode: service.priceCents > 0 ? 'manual' : 'none',
      amountDueCents: service.priceCents,
      amountPaidCents: 0,
      refundStatus: 'none',
      notes: parsed.notes ? [parsed.notes] : [],
      createdAt: new Date().toISOString(),
    };

    return withBookingManagementFields({
      ...booking,
      service,
      formattedAmountDue: formatPrice(service.priceCents),
      formattedAmountPaid: formatPrice(0),
      checkoutUrl: null,
      demo: service.priceCents > 0,
      confirmation: {
        title: 'Booking confirmed',
        summary: `${service.name} at ${slotCheck.slot.localTime} on ${slotCheck.day.label}`,
        emailsQueued: ['customer.confirmation', 'provider.new_booking', 'customer.reminder'],
        calendarFile: `slotfen-${booking.id}.ics`,
      },
    } as BookingView & {
      confirmation: {
        title: string;
        summary: string;
        emailsQueued: string[];
        calendarFile: string;
      };
    });
  }

  const bookingResult = await db.transaction(async (tx) => {
    const [slotRow] = await tx
      .select({ slot: schema.bookingSlots, service: schema.bookingServices })
      .from(schema.bookingSlots)
      .innerJoin(schema.bookingServices, eq(schema.bookingSlots.serviceId, schema.bookingServices.id))
      .where(eq(schema.bookingSlots.id, parsed.slotId))
      .limit(1);

    if (!slotRow) throw new Error('SLOT_NOT_FOUND');
    if (slotRow.service.slug !== parsed.serviceSlug) throw new Error('SERVICE_SLOT_MISMATCH');
    if (slotRow.slot.status !== 'available') throw new Error('SLOT_UNAVAILABLE');
    if (slotRow.service.leadTimeHours > 0) {
      const minimumStartMs = Date.now() + (slotRow.service.leadTimeHours * 3_600_000);
      if (new Date(slotRow.slot.startsAt).getTime() < minimumStartMs) throw new Error('LEAD_TIME_REQUIRED');
    }

    const { start, end } = dayBounds(slotRow.slot.date);
    const [dailyCount] = await tx
      .select({ total: count() })
      .from(schema.bookings)
      .where(and(
        gte(schema.bookings.startsAt, start),
        lt(schema.bookings.startsAt, end),
        ne(schema.bookings.status, 'cancelled'),
      ));

    if ((dailyCount?.total ?? 0) >= MAX_BOOKINGS_PER_DAY) throw new Error('DAILY_LIMIT_REACHED');

    const now = new Date().toISOString();
    const bookingId = `bk_${randomUUID()}`;
    const amountDueCents = slotRow.service.priceCents;
    const checkoutRequired = amountDueCents > 0 && hasStripeCheckout();
    const paymentStatus: BookingPaymentStatus = amountDueCents === 0
      ? 'not_required'
      : checkoutRequired
        ? 'pending'
        : 'unpaid';
    const paymentMode: BookingPaymentMode = amountDueCents === 0
      ? 'none'
      : checkoutRequired
        ? 'checkout'
        : 'manual';
    const bookingStatus = checkoutRequired ? 'pending' : 'confirmed';
    const slotStatus = checkoutRequired ? 'held' : 'booked';
    const [updatedSlot] = await tx
      .update(schema.bookingSlots)
      .set({ status: slotStatus, updatedAt: now })
      .where(and(eq(schema.bookingSlots.id, parsed.slotId), eq(schema.bookingSlots.status, 'available')))
      .returning();

    if (!updatedSlot) throw new Error('SLOT_UNAVAILABLE');

    const [booking] = await tx
      .insert(schema.bookings)
      .values({
        id: bookingId,
        userId: context.userId ?? null,
        serviceId: slotRow.service.id,
        slotId: slotRow.slot.id,
        customerName: parsed.customer.name,
        customerEmail: parsed.customer.email,
        customerPhone: parsed.customer.phone ?? null,
        startsAt: slotRow.slot.startsAt,
        endsAt: slotRow.slot.endsAt,
        timezone: parsed.customer.timezone,
        status: bookingStatus,
        paymentStatus,
        paymentMode,
        amountDueCents,
        amountPaidCents: 0,
        stripeCheckoutSessionId: null,
        stripePaymentIntentId: null,
        refundStatus: 'none',
        refundedAt: null,
        customerNotes: parsed.notes ?? null,
        cancellationReason: null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    if (!booking) throw new Error('BOOKING_CREATE_FAILED');

    const reminderAt = new Date(booking.startsAt);
    reminderAt.setUTCHours(reminderAt.getUTCHours() - 24);
    await tx.insert(schema.bookingReminders)
      .values(checkoutRequired
        ? [{
          id: `rem_provider_${booking.id}`,
          bookingId: booking.id,
          reminderType: 'provider.new_booking',
          scheduledFor: now,
          status: 'queued',
          sentAt: null,
          createdAt: now,
        }]
        : [
          {
            id: `rem_confirmation_${booking.id}`,
            bookingId: booking.id,
            reminderType: 'customer.confirmation',
            scheduledFor: now,
            status: 'queued',
            sentAt: null,
            createdAt: now,
          },
          {
            id: `rem_provider_${booking.id}`,
            bookingId: booking.id,
            reminderType: 'provider.new_booking',
            scheduledFor: now,
            status: 'queued',
            sentAt: null,
            createdAt: now,
          },
          {
            id: `rem_reminder_${booking.id}`,
            bookingId: booking.id,
            reminderType: 'customer.reminder',
            scheduledFor: reminderAt.toISOString(),
            status: 'queued',
            sentAt: null,
            createdAt: now,
          },
        ]);

    const service = toServiceView(slotRow.service);
    return {
      ...toBookingView(booking, slotRow.service),
      confirmation: {
        title: checkoutRequired ? 'Payment required' : 'Booking confirmed',
        summary: `${service.name} at ${slotRow.slot.localTime} on ${dateLabel(slotRow.slot.date)}`,
        emailsQueued: checkoutRequired
          ? ['provider.new_booking']
          : ['customer.confirmation', 'provider.new_booking', 'customer.reminder'],
        calendarFile: `slotfen-${booking.id}.ics`,
      },
    };
  });

  if (bookingResult.paymentMode === 'checkout' && bookingResult.service) {
    try {
      const checkout = await createBookingCheckoutSession(bookingResult, bookingResult.service);
      await db
        .update(schema.bookings)
        .set({
          stripeCheckoutSessionId: checkout.id,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(schema.bookings.id, bookingResult.id));
      bookingResult.checkoutUrl = checkout.url;
    } catch (error) {
      await cancelPendingPaymentBooking(
        bookingResult.id,
        'Stripe Checkout session could not be created.',
      );
      publishBookingAvailabilityEvent({
        type: 'slot.released',
        serviceSlug: bookingResult.serviceSlug,
        slotId: parsed.slotId,
        status: 'available',
        at: new Date().toISOString(),
      });
      throw error;
    }
  }

  publishBookingAvailabilityEvent({
    type: 'slot.booked',
    serviceSlug: bookingResult.serviceSlug,
    slotId: parsed.slotId,
    status: bookingResult.paymentMode === 'checkout' ? 'held' : 'booked',
    at: new Date().toISOString(),
  });

  return bookingResult;
}

export async function markBookingPaid(
  bookingId: string,
  stripe: { stripeCheckoutSessionId?: string; stripePaymentIntentId?: string },
  database: BookingDatabase = db,
): Promise<void> {
  const now = new Date().toISOString();
  const [row] = await database
    .select({ booking: schema.bookings, service: schema.bookingServices, slot: schema.bookingSlots })
    .from(schema.bookings)
    .innerJoin(schema.bookingServices, eq(schema.bookings.serviceId, schema.bookingServices.id))
    .innerJoin(schema.bookingSlots, eq(schema.bookings.slotId, schema.bookingSlots.id))
    .where(eq(schema.bookings.id, bookingId))
    .limit(1);

  if (!row) {
    logger.warn({ bookingId }, 'Stripe marked an unknown booking as paid');
    return;
  }

  if (row.booking.paymentStatus === 'paid') {
    logger.info({ bookingId }, 'Booking payment already marked paid');
    return;
  }

  await database
    .update(schema.bookings)
    .set({
      status: 'confirmed',
      paymentStatus: 'paid',
      amountPaidCents: row.booking.amountDueCents,
      stripeCheckoutSessionId: stripe.stripeCheckoutSessionId ?? row.booking.stripeCheckoutSessionId,
      stripePaymentIntentId: stripe.stripePaymentIntentId ?? row.booking.stripePaymentIntentId,
      updatedAt: now,
    })
    .where(eq(schema.bookings.id, bookingId));

  await database
    .update(schema.bookingSlots)
    .set({ status: 'booked', updatedAt: now })
    .where(eq(schema.bookingSlots.id, row.booking.slotId));

  const reminderAt = new Date(row.booking.startsAt);
  reminderAt.setUTCHours(reminderAt.getUTCHours() - 24);
  await database
    .insert(schema.bookingReminders)
    .values([
      {
        id: `rem_confirmation_${bookingId}`,
        bookingId,
        reminderType: 'customer.confirmation',
        scheduledFor: now,
        status: 'queued',
        sentAt: null,
        createdAt: now,
      },
      {
        id: `rem_receipt_${bookingId}`,
        bookingId,
        reminderType: 'customer.receipt',
        scheduledFor: now,
        status: 'queued',
        sentAt: null,
        createdAt: now,
      },
      {
        id: `rem_reminder_${bookingId}`,
        bookingId,
        reminderType: 'customer.reminder',
        scheduledFor: reminderAt.toISOString(),
        status: 'queued',
        sentAt: null,
        createdAt: now,
      },
    ])
    .onConflictDoNothing();

  publishBookingAvailabilityEvent({
    type: 'slot.booked',
    serviceSlug: row.service.slug,
    slotId: row.slot.id,
    status: 'booked',
    at: now,
  });
}

export async function markBookingPaymentFailed(
  bookingId: string,
  database: BookingDatabase = db,
  reason = 'Stripe Checkout payment failed.',
): Promise<void> {
  const now = new Date().toISOString();
  const [row] = await database
    .select({ booking: schema.bookings, service: schema.bookingServices, slot: schema.bookingSlots })
    .from(schema.bookings)
    .innerJoin(schema.bookingServices, eq(schema.bookings.serviceId, schema.bookingServices.id))
    .innerJoin(schema.bookingSlots, eq(schema.bookings.slotId, schema.bookingSlots.id))
    .where(eq(schema.bookings.id, bookingId))
    .limit(1);

  if (!row || row.booking.paymentStatus === 'paid') return;

  await database
    .update(schema.bookings)
    .set({
      status: 'cancelled',
      paymentStatus: 'failed',
      cancellationReason: reason,
      updatedAt: now,
    })
    .where(eq(schema.bookings.id, bookingId));

  await database
    .update(schema.bookingSlots)
    .set({ status: 'available', updatedAt: now })
    .where(eq(schema.bookingSlots.id, row.booking.slotId));

  publishBookingAvailabilityEvent({
    type: 'slot.released',
    serviceSlug: row.service.slug,
    slotId: row.slot.id,
    status: 'available',
    at: now,
  });
}

export async function markBookingRefundedByPaymentIntent(
  stripePaymentIntentId: string,
  database: BookingDatabase = db,
): Promise<void> {
  const now = new Date().toISOString();
  await database
    .update(schema.bookings)
    .set({
      paymentStatus: 'refunded',
      refundStatus: 'refunded',
      refundedAt: now,
      updatedAt: now,
    })
    .where(eq(schema.bookings.stripePaymentIntentId, stripePaymentIntentId));
}

export async function getBooking(id: string): Promise<BookingView | null> {
  if (shouldUseStaticCatalogue()) return staticBooking(id);

  const [row] = await db
    .select({ booking: schema.bookings, service: schema.bookingServices })
    .from(schema.bookings)
    .innerJoin(schema.bookingServices, eq(schema.bookings.serviceId, schema.bookingServices.id))
    .where(eq(schema.bookings.id, id))
    .limit(1);

  if (!row) return null;

  const notes = await db
    .select()
    .from(schema.bookingNotes)
    .where(eq(schema.bookingNotes.bookingId, id))
    .orderBy(asc(schema.bookingNotes.createdAt));

  return toBookingView(row.booking, row.service, notes);
}

export async function getPublicBooking(id: string, token?: string | null): Promise<BookingView | null> {
  const booking = await getBooking(id);
  if (!booking || !verifyBookingManagementToken(booking, token)) return null;
  return booking;
}

export async function listBookings(status?: string): Promise<BookingView[]> {
  if (shouldUseStaticCatalogue()) {
    return demoBookings
      .filter((booking) => !status || booking.status === status)
      .map((booking) => staticBooking(booking.id))
      .filter((booking): booking is BookingView => Boolean(booking));
  }

  const query = db
    .select({ booking: schema.bookings, service: schema.bookingServices })
    .from(schema.bookings)
    .innerJoin(schema.bookingServices, eq(schema.bookings.serviceId, schema.bookingServices.id));

  const rows = status
    ? await query.where(eq(schema.bookings.status, status)).orderBy(desc(schema.bookings.startsAt), desc(schema.bookings.id))
    : await query.orderBy(desc(schema.bookings.startsAt), desc(schema.bookings.id));

  const noteRows = await db.select().from(schema.bookingNotes).orderBy(asc(schema.bookingNotes.createdAt));

  return rows.map((row) =>
    toBookingView(
      row.booking,
      row.service,
      noteRows.filter((note) => note.bookingId === row.booking.id),
    ),
  );
}

export async function listCustomerBookings(input: unknown): Promise<BookingView[]> {
  const parsed = customerBookingsQuerySchema.parse(input);

  if (shouldUseStaticCatalogue()) {
    return demoBookings
      .filter((booking) => !parsed.email || booking.customerEmail === parsed.email)
      .map((booking) => staticBooking(booking.id))
      .filter((booking): booking is BookingView => Boolean(booking));
  }

  const whereClause = parsed.userId && parsed.email
    ? or(eq(schema.bookings.userId, parsed.userId), eq(schema.bookings.customerEmail, parsed.email))
    : parsed.userId
      ? eq(schema.bookings.userId, parsed.userId)
      : eq(schema.bookings.customerEmail, parsed.email!);

  const rows = await db
    .select({ booking: schema.bookings, service: schema.bookingServices })
    .from(schema.bookings)
    .innerJoin(schema.bookingServices, eq(schema.bookings.serviceId, schema.bookingServices.id))
    .where(whereClause)
    .orderBy(desc(schema.bookings.startsAt), desc(schema.bookings.id));

  const noteRows = await db.select().from(schema.bookingNotes).orderBy(asc(schema.bookingNotes.createdAt));

  return rows.map((row) =>
    toBookingView(
      row.booking,
      row.service,
      noteRows.filter((note) => note.bookingId === row.booking.id),
    ),
  );
}

export async function cancelBooking(id: string, input: unknown) {
  const parsed = cancelBookingSchema.parse(input);
  const booking = await getBooking(id);
  if (!booking) return null;
  assertBookingCanBeChanged(booking.status, 'cancelled');

  const hoursUntilStart = (new Date(booking.startsAt).getTime() - Date.now()) / 3_600_000;
  const canCancel = hoursUntilStart >= CANCELLATION_NOTICE_HOURS;

  if (shouldUseStaticCatalogue() || !canCancel) {
    return {
      ...booking,
      canCancel,
      policy: `${CANCELLATION_NOTICE_HOURS} hour cancellation window`,
      nextStatus: canCancel ? 'cancelled' : booking.status,
      emailsQueued: ['customer.cancellation', 'provider.cancellation'],
    };
  }

  const now = new Date().toISOString();
  let releasedSlotId: string | null = null;
  await db.transaction(async (tx) => {
    const [row] = await tx.select().from(schema.bookings).where(eq(schema.bookings.id, id)).limit(1);
    if (!row) return;
    assertBookingCanBeChanged(row.status, 'cancelled');
    releasedSlotId = row.slotId;
    await tx.update(schema.bookings)
      .set({
        status: 'cancelled',
        ...(row.paymentStatus === 'paid' ? { refundStatus: 'requested' } : {}),
        cancellationReason: parsed.reason ?? null,
        updatedAt: now,
      })
      .where(eq(schema.bookings.id, id));
    await tx.update(schema.bookingSlots)
      .set({ status: 'available', updatedAt: now })
      .where(and(
        eq(schema.bookingSlots.id, row.slotId),
        inArray(schema.bookingSlots.status, OCCUPIED_SLOT_STATUSES),
      ));
  });

  const updatedBooking = await getBooking(id);
  if (updatedBooking && releasedSlotId) {
    publishBookingAvailabilityEvent({
      type: 'slot.released',
      serviceSlug: updatedBooking.serviceSlug,
      slotId: releasedSlotId,
      status: 'available',
      at: new Date().toISOString(),
    });
  }
  return {
    ...(updatedBooking ?? booking),
    canCancel,
    policy: `${CANCELLATION_NOTICE_HOURS} hour cancellation window`,
    nextStatus: 'cancelled',
    emailsQueued: ['customer.cancellation', 'provider.cancellation'],
  };
}

export async function cancelPublicBooking(id: string, token: string | null | undefined, input: unknown) {
  const booking = await getPublicBooking(id, token);
  if (!booking) return null;
  assertBookingCanBeChanged(booking.status, 'cancelled');
  return cancelBooking(id, input);
}

export async function rescheduleBooking(id: string, input: unknown) {
  const parsed = rescheduleBookingSchema.parse(input);
  const booking = await getBooking(id);
  if (!booking) return null;
  assertBookingCanBeChanged(booking.status, 'rescheduled');
  assertBookingStartsInFuture(booking.startsAt, 'rescheduled');

  if (shouldUseStaticCatalogue()) {
    const slotCheck = await validateSlot(booking.serviceSlug, parsed.slotId);
    if (!slotCheck.ok) throw new Error(slotCheck.code);
    return {
      ...booking,
      startsAt: slotCheck.slot.startsAt,
      status: 'confirmed',
      emailsQueued: ['customer.reschedule', 'provider.reschedule'],
    };
  }

  let releasedSlotId: string | null = null;
  await db.transaction(async (tx) => {
    const [existing] = await tx.select().from(schema.bookings).where(eq(schema.bookings.id, id)).limit(1);
    if (!existing) throw new Error('BOOKING_NOT_FOUND');
    assertBookingCanBeChanged(existing.status, 'rescheduled');
    assertBookingStartsInFuture(existing.startsAt, 'rescheduled');
    releasedSlotId = existing.slotId;

    const [slotRow] = await tx
      .select({ slot: schema.bookingSlots, service: schema.bookingServices })
      .from(schema.bookingSlots)
      .innerJoin(schema.bookingServices, eq(schema.bookingSlots.serviceId, schema.bookingServices.id))
      .where(eq(schema.bookingSlots.id, parsed.slotId))
      .limit(1);

    if (!slotRow) throw new Error('SLOT_NOT_FOUND');
    if (slotRow.service.slug !== booking.serviceSlug) throw new Error('SERVICE_SLOT_MISMATCH');
    if (slotRow.slot.status !== 'available') throw new Error('SLOT_UNAVAILABLE');

    const now = new Date().toISOString();
    const [updatedSlot] = await tx
      .update(schema.bookingSlots)
      .set({ status: 'booked', updatedAt: now })
      .where(and(eq(schema.bookingSlots.id, parsed.slotId), eq(schema.bookingSlots.status, 'available')))
      .returning();

    if (!updatedSlot) throw new Error('SLOT_UNAVAILABLE');

    await tx.update(schema.bookingSlots)
      .set({ status: 'available', updatedAt: now })
      .where(and(
        eq(schema.bookingSlots.id, existing.slotId),
        inArray(schema.bookingSlots.status, OCCUPIED_SLOT_STATUSES),
      ));

    await tx.update(schema.bookings)
      .set({
        slotId: slotRow.slot.id,
        startsAt: slotRow.slot.startsAt,
        endsAt: slotRow.slot.endsAt,
        status: 'confirmed',
        updatedAt: now,
      })
      .where(eq(schema.bookings.id, id));
  });

  const updatedBooking = await getBooking(id);
  if (updatedBooking) {
    if (releasedSlotId) {
      publishBookingAvailabilityEvent({
        type: 'slot.released',
        serviceSlug: updatedBooking.serviceSlug,
        slotId: releasedSlotId,
        status: 'available',
        at: new Date().toISOString(),
      });
    }
    publishBookingAvailabilityEvent({
      type: 'slot.booked',
      serviceSlug: updatedBooking.serviceSlug,
      slotId: parsed.slotId,
      status: 'booked',
      at: new Date().toISOString(),
    });
  }
  return updatedBooking
    ? { ...updatedBooking, emailsQueued: ['customer.reschedule', 'provider.reschedule'] }
    : null;
}

export async function reschedulePublicBooking(id: string, token: string | null | undefined, input: unknown) {
  const booking = await getPublicBooking(id, token);
  if (!booking) return null;
  assertBookingCanBeChanged(booking.status, 'rescheduled');
  assertBookingStartsInFuture(booking.startsAt, 'rescheduled');
  return rescheduleBooking(id, input);
}

export async function updateBookingStatus(id: string, input: unknown): Promise<BookingView | null> {
  const parsed = adminBookingStatusSchema.parse(input);
  const booking = await getBooking(id);
  if (!booking) return null;

  if (shouldUseStaticCatalogue()) {
    return {
      ...booking,
      status: parsed.status,
      notes: parsed.note ? [...booking.notes, parsed.note] : booking.notes,
    };
  }

  const now = new Date().toISOString();
  let releasedSlotId: string | null = null;
  await db.transaction(async (tx) => {
    const [row] = await tx.select().from(schema.bookings).where(eq(schema.bookings.id, id)).limit(1);
    if (!row) throw new Error('BOOKING_NOT_FOUND');

    await tx.update(schema.bookings)
      .set({
        status: parsed.status,
        updatedAt: now,
        ...(parsed.status === 'cancelled'
          ? {
            cancellationReason: parsed.note ?? row.cancellationReason,
            ...(row.paymentStatus === 'paid' ? { refundStatus: 'requested' } : {}),
          }
          : {}),
      })
      .where(eq(schema.bookings.id, id));

    if (parsed.status === 'cancelled') {
      releasedSlotId = row.slotId;
      await tx.update(schema.bookingSlots)
        .set({ status: 'available', updatedAt: now })
        .where(eq(schema.bookingSlots.id, row.slotId));
    }

    if (parsed.note) {
      await tx.insert(schema.bookingNotes)
        .values({
          id: `note_${crypto.randomUUID()}`,
          bookingId: id,
          userId: parsed.userId ?? null,
          note: parsed.note,
          createdAt: now,
        });
    }
  });

  const updatedBooking = await getBooking(id);
  if (updatedBooking && releasedSlotId) {
    publishBookingAvailabilityEvent({
      type: 'slot.released',
      serviceSlug: updatedBooking.serviceSlug,
      slotId: releasedSlotId,
      status: 'available',
      at: new Date().toISOString(),
    });
  }
  return updatedBooking;
}

export async function addAdminNote(input: unknown) {
  const parsed = adminNoteSchema.parse(input);
  const booking = await getBooking(parsed.bookingId);
  if (!booking) return null;

  if (shouldUseStaticCatalogue()) {
    return { ...booking, notes: [...booking.notes, parsed.note] };
  }

  await db.insert(schema.bookingNotes)
    .values({
      id: `note_${crypto.randomUUID()}`,
      bookingId: parsed.bookingId,
      userId: null,
      note: parsed.note,
      createdAt: new Date().toISOString(),
    });

  return getBooking(parsed.bookingId);
}

export async function processDueBookingReminders(options: ProcessDueBookingRemindersOptions = {}) {
  if (shouldUseStaticCatalogue()) return { processed: 0, failed: 0 };

  const now = options.now ?? new Date().toISOString();
  const limit = options.limit ?? 50;
  const sender = options.send ?? sendEmail;
  const rows = await db
    .select({
      reminder: schema.bookingReminders,
      booking: schema.bookings,
      service: schema.bookingServices,
    })
    .from(schema.bookingReminders)
    .innerJoin(schema.bookings, eq(schema.bookingReminders.bookingId, schema.bookings.id))
    .innerJoin(schema.bookingServices, eq(schema.bookings.serviceId, schema.bookingServices.id))
    .where(and(
      eq(schema.bookingReminders.status, 'queued'),
      lte(schema.bookingReminders.scheduledFor, now),
    ))
    .orderBy(asc(schema.bookingReminders.scheduledFor), asc(schema.bookingReminders.id))
    .limit(limit);

  let processed = 0;
  let failed = 0;
  for (const row of rows) {
    const email = buildReminderEmail(row.reminder.reminderType, row.booking, row.service);
    try {
      await sender(email);
      await db.update(schema.bookingReminders)
        .set({ status: 'sent', sentAt: now })
        .where(eq(schema.bookingReminders.id, row.reminder.id));
      processed += 1;
    } catch {
      await db.update(schema.bookingReminders)
        .set({ status: 'failed' })
        .where(eq(schema.bookingReminders.id, row.reminder.id));
      failed += 1;
    }
  }

  return { processed, failed };
}

export async function getBookingAnalytics() {
  if (shouldUseStaticCatalogue()) {
    const total = demoBookings.length;
    const cancelled = demoBookings.filter((booking) => booking.status === 'cancelled').length;
    const confirmed = demoBookings.filter((booking) => booking.status === 'confirmed').length;
    const popularSlots = staticAvailableSlots().slice(0, 3).map((slot) => slot.localTime);
    return {
      total,
      confirmed,
      cancellationRate: total > 0 ? Math.round((cancelled / total) * 100) : 0,
      capacityUsed: 68,
      popularSlots,
      remindersQueued: total * 2,
    };
  }

  const [bookingTotal, confirmedTotal, cancelledTotal, slotTotal, occupiedSlotTotal, reminderTotal] = await Promise.all([
    db.select({ total: count() }).from(schema.bookings),
    db.select({ total: count() }).from(schema.bookings).where(eq(schema.bookings.status, 'confirmed')),
    db.select({ total: count() }).from(schema.bookings).where(eq(schema.bookings.status, 'cancelled')),
    db.select({ total: count() }).from(schema.bookingSlots),
    db.select({ total: count() }).from(schema.bookingSlots).where(ne(schema.bookingSlots.status, 'available')),
    db.select({ total: count() }).from(schema.bookingReminders).where(eq(schema.bookingReminders.status, 'queued')),
  ]);
  const popularSlots = (await getAvailableSlots()).slice(0, 3).map((slot) => slot.localTime);
  const total = bookingTotal[0]?.total ?? 0;
  const cancelled = cancelledTotal[0]?.total ?? 0;
  const slots = slotTotal[0]?.total ?? 0;

  return {
    total,
    confirmed: confirmedTotal[0]?.total ?? 0,
    cancellationRate: total > 0 ? Math.round((cancelled / total) * 100) : 0,
    capacityUsed: slots > 0 ? Math.round(((occupiedSlotTotal[0]?.total ?? 0) / slots) * 100) : 0,
    popularSlots,
    remindersQueued: reminderTotal[0]?.total ?? 0,
  };
}

export async function exportBookingsCsv(): Promise<string> {
  const rows = [
    ['id', 'customer_name', 'customer_email', 'service', 'starts_at', 'timezone', 'status'],
    ...(await listBookings()).map((booking) => [
      booking.id,
      booking.customerName,
      booking.customerEmail,
      booking.service?.name ?? booking.serviceSlug,
      booking.startsAt,
      booking.timezone,
      booking.status,
    ]),
  ];
  return rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
}
