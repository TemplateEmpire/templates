'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';

type ServiceOption = {
  id: string;
  slug: string;
  name: string;
  durationMinutes: number;
  bufferMinutes: number;
  leadTimeHours: number;
  priceCents: number;
  description: string;
  category: string;
  active?: boolean;
};

const bookingStatuses = ['pending', 'confirmed', 'completed', 'cancelled', 'no_show'] as const;
const slotStatuses = ['available', 'held', 'booked', 'blocked'] as const;

function fieldClasses() {
  return 'h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground';
}

function getErrorMessage(body: unknown, fallback: string) {
  if (
    body &&
    typeof body === 'object' &&
    'error' in body &&
    body.error &&
    typeof body.error === 'object' &&
    'message' in body.error &&
    typeof body.error.message === 'string'
  ) {
    return body.error.message;
  }
  return fallback;
}

function centsFromCurrency(value: FormDataEntryValue | null) {
  return Math.round(Number(value ?? 0) * 100);
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function minutesFromTime(value: FormDataEntryValue | null) {
  const [hours = 9, minutes = 0] = String(value ?? '09:00').split(':').map((part) => Number(part));
  return (hours * 60) + minutes;
}

function zonedDateTimeToUtc(value: string, timeZone: string): Date {
  const [date = '', time = '00:00'] = value.split('T');
  const [year = 1970, month = 1, day = 1] = date.split('-').map(Number);
  const [hour = 0, minute = 0] = time.split(':').map(Number);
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

function localTimeForZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    timeZone,
  }).format(date);
}

export function AdminBookingActions({
  bookingId,
  status,
}: {
  bookingId: string;
  status: string;
}) {
  const { fetchWithAuth } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setPending(true);
    const response = await fetchWithAuth(`/api/bookings/admin/bookings/${bookingId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: String(form.get('status') ?? status),
        note: String(form.get('note') ?? '').trim() || undefined,
      }),
    });
    const body = await response.json().catch(() => null);
    setPending(false);

    if (!response.ok) {
      toast.error(getErrorMessage(body, 'Booking update failed'));
      return;
    }

    formElement.reset();
    toast.success('Booking updated');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 grid gap-2 sm:grid-cols-[9rem_minmax(0,1fr)_auto]">
      <select name="status" defaultValue={status} className={fieldClasses()} aria-label={`Status for booking ${bookingId}`}>
        {bookingStatuses.map((option) => (
          <option key={option} value={option}>{option.replace(/_/g, ' ')}</option>
        ))}
      </select>
      <input name="note" aria-label={`Admin note for booking ${bookingId}`} maxLength={500} placeholder="Admin note" className={fieldClasses()} />
      <Button type="submit" disabled={pending}>
        {pending ? 'Saving...' : 'Save'}
      </Button>
    </form>
  );
}

export function ServiceCreateForm() {
  const { fetchWithAuth } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const name = String(form.get('name') ?? '').trim();
    setPending(true);
    const response = await fetchWithAuth('/api/bookings/admin/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: slugify(name),
        name,
        description: String(form.get('description') || `${name} booking service.`),
        durationMinutes: Number(form.get('durationMinutes') ?? 60),
        priceCents: centsFromCurrency(form.get('price')),
        bufferMinutes: Number(form.get('bufferMinutes') ?? 15),
        leadTimeHours: Number(form.get('leadTimeHours') ?? 24),
        category: String(form.get('category') || 'Consulting'),
        active: form.get('active') === 'on',
        sortOrder: 0,
      }),
    });
    const body = await response.json().catch(() => null);
    setPending(false);

    if (!response.ok) {
      toast.error(getErrorMessage(body, 'Service create failed'));
      return;
    }

    formElement.reset();
    toast.success('Service created');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg border border-border bg-card p-5 lg:grid-cols-6">
      <div className="lg:col-span-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="service-name">Name</label>
        <input id="service-name" name="name" required className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="service-price">Price</label>
        <input id="service-price" name="price" min="0" step="0.01" type="number" required className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="service-duration">Duration</label>
        <input id="service-duration" name="durationMinutes" min="5" type="number" defaultValue="60" required className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="service-buffer">Buffer</label>
        <input id="service-buffer" name="bufferMinutes" min="0" type="number" defaultValue="15" required className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="service-lead">Lead time</label>
        <input id="service-lead" name="leadTimeHours" min="0" type="number" defaultValue="24" required className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <div className="lg:col-span-3">
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="service-description">Description</label>
        <input id="service-description" name="description" required minLength={10} className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <div className="lg:col-span-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="service-category">Category</label>
        <input id="service-category" name="category" defaultValue="Consulting" required className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <input name="active" type="checkbox" className="h-4 w-4 accent-primary" defaultChecked />
        Active
      </label>
      <Button type="submit" disabled={pending} className="lg:col-start-6">
        {pending ? 'Creating...' : 'Create service'}
      </Button>
    </form>
  );
}

export function ServiceUpdateForm({ service }: { service: ServiceOption }) {
  const { fetchWithAuth } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    const response = await fetchWithAuth(`/api/bookings/admin/services/${service.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        priceCents: centsFromCurrency(form.get('price')),
        durationMinutes: Number(form.get('durationMinutes') ?? service.durationMinutes),
        bufferMinutes: Number(form.get('bufferMinutes') ?? service.bufferMinutes),
        leadTimeHours: Number(form.get('leadTimeHours') ?? service.leadTimeHours),
        active: form.get('active') === 'on',
      }),
    });
    const body = await response.json().catch(() => null);
    setPending(false);

    if (!response.ok) {
      toast.error(getErrorMessage(body, 'Service update failed'));
      return;
    }

    toast.success('Service updated');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 grid gap-2">
      <div className="grid gap-2 sm:grid-cols-3">
        <input name="price" aria-label={`${service.name} price`} min="0" step="0.01" type="number" defaultValue={(service.priceCents / 100).toFixed(2)} className={fieldClasses()} />
        <input name="durationMinutes" aria-label={`${service.name} duration`} min="5" type="number" defaultValue={service.durationMinutes} className={fieldClasses()} />
        <input name="bufferMinutes" aria-label={`${service.name} buffer`} min="0" type="number" defaultValue={service.bufferMinutes} className={fieldClasses()} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <input name="active" type="checkbox" className="h-4 w-4 accent-primary" defaultChecked={service.active ?? true} />
          Active
        </label>
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? 'Saving...' : 'Save service'}
        </Button>
      </div>
    </form>
  );
}

export function AvailabilityAdminForms({ services }: { services: ServiceOption[] }) {
  const { fetchWithAuth } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  const defaultService = services[0];

  if (!defaultService) {
    return (
      <section className="rounded-lg border border-border bg-card p-5">
        <p className="font-display text-xl font-semibold">Create a service first</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Availability slots, blocks, and weekly rules need at least one booking service.
        </p>
      </section>
    );
  }

  async function submit(path: string, form: FormData, payload: Record<string, unknown>, label: string) {
    setPending(label);
    const response = await fetchWithAuth(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await response.json().catch(() => null);
    setPending(null);

    if (!response.ok) {
      toast.error(getErrorMessage(body, `${label} failed`));
      return;
    }

    toast.success(`${label} saved`);
    router.refresh();
  }

  async function createSlot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const timezone = String(form.get('timezone') || 'Europe/London');
    const startsAt = zonedDateTimeToUtc(String(form.get('startsAt')), timezone);
    const service = services.find((candidate) => candidate.id === String(form.get('serviceId'))) ?? defaultService;
    if (!service) {
      toast.error('Create a service before adding slots.');
      return;
    }
    const endsAt = new Date(startsAt.getTime() + service.durationMinutes * 60_000);
    await submit('/api/bookings/admin/availability/slots', form, {
      serviceId: service.id,
      startsAt: startsAt.toISOString(),
      endsAt: endsAt.toISOString(),
      localTime: localTimeForZone(startsAt, timezone),
      timezone,
      room: String(form.get('room') || 'Consulting room'),
      status: String(form.get('status') || 'available'),
    }, 'Slot');
  }

  async function blockDate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await submit('/api/bookings/admin/availability/blocks', form, {
      serviceId: null,
      date: String(form.get('date')),
      reason: String(form.get('reason') || 'Blocked by admin'),
    }, 'Block date');
  }

  async function upsertRule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await submit('/api/bookings/admin/availability/rules', form, {
      serviceId: String(form.get('serviceId') || defaultService?.id),
      weekday: Number(form.get('weekday') ?? 1),
      startsMinute: minutesFromTime(form.get('startsAt')),
      endsMinute: minutesFromTime(form.get('endsAt')),
      timezone: String(form.get('timezone') || 'Europe/London'),
      maxBookings: Number(form.get('maxBookings') ?? 8),
      active: true,
    }, 'Weekly rule');
  }

  return (
    <section className="grid gap-4 xl:grid-cols-3">
      <form onSubmit={(event) => void createSlot(event)} className="rounded-lg border border-border bg-card p-5">
        <p className="font-display text-xl font-semibold">Add slot</p>
        <div className="mt-4 grid gap-3">
          <ServiceSelect services={services} />
          <input name="startsAt" aria-label="Slot start" type="datetime-local" required className={fieldClasses()} />
          <input name="timezone" aria-label="Time zone" defaultValue="Europe/London" required className={fieldClasses()} />
          <input name="room" aria-label="Room" defaultValue="Consulting room" required className={fieldClasses()} />
          <select name="status" aria-label="Slot status" defaultValue="available" className={fieldClasses()}>
            {slotStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
          <Button type="submit" disabled={pending !== null}>{pending === 'Slot' ? 'Saving...' : 'Create slot'}</Button>
        </div>
      </form>

      <form onSubmit={(event) => void blockDate(event)} className="rounded-lg border border-border bg-card p-5">
        <p className="font-display text-xl font-semibold">Block date</p>
        <div className="mt-4 grid gap-3">
          <p className="rounded-md border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
            Blocks apply to all services for this date.
          </p>
          <input name="date" aria-label="Date to block" type="date" required className={fieldClasses()} />
          <input name="reason" aria-label="Reason" placeholder="Reason" required className={fieldClasses()} />
          <Button type="submit" variant="outline" disabled={pending !== null}>{pending === 'Block date' ? 'Saving...' : 'Block date'}</Button>
        </div>
      </form>

      <form onSubmit={(event) => void upsertRule(event)} className="rounded-lg border border-border bg-card p-5">
        <p className="font-display text-xl font-semibold">Weekly rule</p>
        <div className="mt-4 grid gap-3">
          <ServiceSelect services={services} />
          <select name="weekday" aria-label="Weekday" defaultValue="1" className={fieldClasses()}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => <option key={day} value={index}>{day}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input name="startsAt" aria-label="Opens at" type="time" defaultValue="09:00" required className={fieldClasses()} />
            <input name="endsAt" aria-label="Closes at" type="time" defaultValue="17:00" required className={fieldClasses()} />
          </div>
          <input name="timezone" aria-label="Time zone" defaultValue="Europe/London" required className={fieldClasses()} />
          <input name="maxBookings" aria-label="Most bookings per day" type="number" min="1" defaultValue="8" required className={fieldClasses()} />
          <Button type="submit" variant="outline" disabled={pending !== null}>{pending === 'Weekly rule' ? 'Saving...' : 'Save rule'}</Button>
        </div>
      </form>
    </section>
  );
}

function ServiceSelect({ optional, services }: { optional?: boolean; services: ServiceOption[] }) {
  return (
    <select name="serviceId" aria-label="Service" required={!optional} className={fieldClasses()} defaultValue={optional ? '' : services[0]?.id}>
      {optional ? <option value="">All services</option> : null}
      {services.map((service) => (
        <option key={service.id} value={service.id}>{service.name}</option>
      ))}
    </select>
  );
}
