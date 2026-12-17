'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import { CalendarCheck, Clock, MailCheck, ShieldCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEventStream } from '@/components/events/useEventStream';
import type { AvailabilityDay, BookingService } from '@/lib/booking/catalog';
import type { BookingAvailabilityEvent } from '@/lib/booking/service';

type Service = BookingService & {
  formattedPrice: string;
};

type CustomerDetails = {
  name: string;
  email: string;
  phone: string;
  timezone: string;
  notes: string;
};

const assuranceItems: Array<[LucideIcon, string]> = [
  [ShieldCheck, 'Every slot is checked before you pick it'],
  [Clock, 'Time left between appointments'],
  [MailCheck, 'Confirmation and reminder by email'],
  [CalendarCheck, 'Times shown in your own time zone'],
];

const defaultCustomerDetails: CustomerDetails = {
  name: '',
  email: '',
  phone: '',
  timezone: 'Europe/London',
  notes: '',
};

function isValidTimeZone(timezone: string) {
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: timezone }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

interface BookingWidgetProps {
  services: Service[];
  availability: AvailabilityDay[];
}

export function BookingWidget({ services, availability }: BookingWidgetProps) {
  const router = useRouter();
  const [serviceSlug, setServiceSlug] = useState(services[0]?.slug ?? '');
  const [slotId, setSlotId] = useState('');
  const [liveAvailability, setLiveAvailability] = useState(availability);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customerDetails, setCustomerDetails] = useState(defaultCustomerDetails);
  const selectedService = services.find((service) => service.slug === serviceSlug);

  function updateCustomerDetails(field: keyof CustomerDetails, value: string) {
    setCustomerDetails((current) => ({ ...current, [field]: value }));
  }

  function validateCustomerDetails() {
    const name = customerDetails.name.trim();
    const email = customerDetails.email.trim();
    const timezone = customerDetails.timezone.trim();

    if (!name || !email || !timezone) {
      return { ok: false as const, message: 'Name, email, and timezone are required.' };
    }

    if (name.length < 2) {
      return { ok: false as const, message: 'Enter at least 2 characters for the customer name.' };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false as const, message: 'Enter a valid email address.' };
    }

    if (timezone.length < 3 || !isValidTimeZone(timezone)) {
      return { ok: false as const, message: 'Enter a valid IANA timezone, for example Europe/London.' };
    }

    return {
      ok: true as const,
      payload: {
        customer: {
          name,
          email,
          ...(customerDetails.phone.trim() ? { phone: customerDetails.phone.trim() } : {}),
          timezone,
        },
        ...(customerDetails.notes.trim() ? { notes: customerDetails.notes.trim() } : {}),
      },
    };
  }

  const handleAvailabilityEvent = useCallback((event: BookingAvailabilityEvent) => {
    if (event.type === 'snapshot') {
      setLiveAvailability(event.availability);
      return;
    }

    if (event.type === 'date.blocked' && event.date) {
      setLiveAvailability((current) =>
        current.map((day) => (
          day.date === event.date ? { ...day, blocked: true } : day
        )),
      );
      return;
    }

    if (!event.slotId || !event.status) return;
    const nextStatus = event.status;
    if (nextStatus !== 'available') {
      setSlotId((current) => (current === event.slotId ? '' : current));
    }
    setLiveAvailability((current) =>
      current.map((day) => ({
        ...day,
        slots: day.slots.map((slot) =>
          slot.id === event.slotId ? { ...slot, status: nextStatus } : slot,
        ),
      })),
    );
  }, []);

  useEventStream<BookingAvailabilityEvent>({
    url: `/api/bookings/public/availability/stream?service=${encodeURIComponent(serviceSlug)}`,
    enabled: Boolean(serviceSlug),
    onEvent: handleAvailabilityEvent,
  });

  const availableDays = useMemo(
    () => liveAvailability.map((day) => ({
      ...day,
      slots: day.slots.filter((slot) => slot.serviceSlug === serviceSlug),
    })),
    [liveAvailability, serviceSlug],
  );
  const selectedSlot = availableDays.flatMap((day) => day.slots).find((slot) => slot.id === slotId);

  async function handleConfirmBooking() {
    if (!selectedSlot || !selectedService || submitting) return;
    const validatedDetails = validateCustomerDetails();
    if (!validatedDetails.ok) {
      setError(validatedDetails.message);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/bookings/public/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceSlug,
          slotId,
          ...validatedDetails.payload,
        }),
      });
      const payload = await response.json() as {
        data?: { id?: string; checkoutUrl?: string | null; managementToken?: string };
        error?: { message?: string };
      };

      if (!response.ok || !payload.data?.id) {
        throw new Error(payload.error?.message ?? 'Could not confirm this booking.');
      }

      if (payload.data.checkoutUrl) {
        window.location.assign(payload.data.checkoutUrl);
        return;
      }

      const tokenParam = payload.data.managementToken
        ? `?token=${encodeURIComponent(payload.data.managementToken)}`
        : '';
      router.push(`/book/${payload.data.id}${tokenParam}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not confirm this booking.');
      setSubmitting(false);
    }
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="rounded-lg border border-border bg-card p-5">
        <div className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Step 1</p>
            <h2 className="mt-1 font-display text-3xl font-semibold">Choose a service</h2>
          </div>
          <span className="text-sm text-muted-foreground">Timezone: {customerDetails.timezone || 'Required'}</span>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {services.map((service) => (
            <button
              key={service.slug}
              type="button"
              onClick={() => {
                setServiceSlug(service.slug);
                setSlotId('');
              }}
              className={`rounded-lg border p-4 text-left transition-colors ${
                service.slug === serviceSlug
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background hover:bg-muted'
              }`}
            >
              <span className="block font-display text-xl font-semibold">{service.name}</span>
              <span className="mt-2 block text-sm">{service.durationMinutes} min - {service.formattedPrice}</span>
            </button>
          ))}
        </div>

        <div className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Step 2</p>
          <h3 className="mt-1 font-display text-3xl font-semibold">Pick a time</h3>
          <div className="mt-4 hidden gap-3 md:grid md:grid-cols-4">
            {availableDays.map((day) => (
              <div key={day.date} className="rounded-lg border border-border bg-muted p-4">
                <p className="font-display text-2xl font-semibold">{day.weekday}</p>
                <p className="text-sm text-muted-foreground">{day.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {availableDays.flatMap((day) => day.slots.map((slot) => ({ day, slot }))).map(({ day, slot }) => {
              const selectable = slot.status === 'available' && !day.blocked;
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={!selectable}
                  onClick={() => setSlotId(slot.id)}
                  className={`min-h-28 rounded-lg border p-4 text-left transition-colors ${
                    slotId === slot.id
                      ? 'border-primary bg-[image:var(--slotfen-slot-sheen)]'
                      : selectable
                        ? 'border-primary/50 bg-background hover:bg-muted'
                        : 'border-border bg-muted text-muted-foreground'
                  }`}
                >
                  <span className="font-display text-3xl font-semibold">{slot.localTime}</span>
                  <span className="mt-3 block text-sm capitalize">{day.weekday} - {slot.status}</span>
                  <span className="mt-1 block text-xs">{slot.room}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <aside className="space-y-4">
        <section className="rounded-lg border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Step 3</p>
          <h2 className="mt-2 font-display text-3xl font-semibold">Confirm details</h2>
          <div className="mt-5 space-y-3 text-sm">
            <input
              aria-label="Customer name"
              className="w-full rounded-md border border-border bg-background px-3 py-2"
              maxLength={120}
              onChange={(event) => updateCustomerDetails('name', event.target.value)}
              placeholder="Name"
              required
              value={customerDetails.name}
            />
            <input
              aria-label="Customer email"
              className="w-full rounded-md border border-border bg-background px-3 py-2"
              maxLength={255}
              onChange={(event) => updateCustomerDetails('email', event.target.value)}
              placeholder="Email"
              required
              type="email"
              value={customerDetails.email}
            />
            <input
              aria-label="Customer phone"
              className="w-full rounded-md border border-border bg-background px-3 py-2"
              maxLength={40}
              onChange={(event) => updateCustomerDetails('phone', event.target.value)}
              placeholder="Phone"
              type="tel"
              value={customerDetails.phone}
            />
            <input
              aria-label="Customer timezone"
              className="w-full rounded-md border border-border bg-background px-3 py-2"
              onChange={(event) => updateCustomerDetails('timezone', event.target.value)}
              placeholder="Timezone"
              required
              value={customerDetails.timezone}
            />
            <textarea
              aria-label="Appointment notes"
              className="min-h-24 w-full rounded-md border border-border bg-background px-3 py-2"
              maxLength={1000}
              onChange={(event) => updateCustomerDetails('notes', event.target.value)}
              placeholder="Notes"
              value={customerDetails.notes}
            />
          </div>
          <div className="mt-4 rounded-md border border-border bg-muted p-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Payment</span>
              <span className="font-semibold">
                {selectedService?.priceCents ? `${selectedService.formattedPrice} - payment handled offline in Lite` : 'Free booking'}
              </span>
            </div>
          </div>
          {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
          <Button className="mt-5 w-full" disabled={!selectedSlot || submitting} onClick={handleConfirmBooking}>
            {submitting ? 'Confirming...' : selectedSlot ? 'Confirm booking' : 'Select a slot'}
          </Button>
        </section>

        {assuranceItems.map(([Icon, label]) => (
          <div key={String(label)} className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 text-sm">
            <Icon className="size-4 text-primary" />
            <span>{label === 'Time left between appointments' ? `${selectedService?.bufferMinutes ?? 15} minute buffer enforced` : label}</span>
          </div>
        ))}
      </aside>
    </section>
  );
}
