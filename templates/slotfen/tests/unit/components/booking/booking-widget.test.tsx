// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { BookingWidget } from '@/components/booking/booking-widget';
import type { AvailabilityDay, BookingService } from '@/lib/booking/catalog';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

interface MockEventSourceInstance {
  url: string;
  onopen: ((this: EventSource, ev: Event) => void) | null;
  onmessage: ((this: EventSource, ev: MessageEvent) => void) | null;
  onerror: ((this: EventSource, ev: Event) => void) | null;
  close: ReturnType<typeof vi.fn>;
  emit: (event: unknown) => void;
}

const eventSources: MockEventSourceInstance[] = [];

class MockEventSource implements MockEventSourceInstance {
  onopen: ((this: EventSource, ev: Event) => void) | null = null;
  onmessage: ((this: EventSource, ev: MessageEvent) => void) | null = null;
  onerror: ((this: EventSource, ev: Event) => void) | null = null;
  close = vi.fn();

  constructor(public url: string) {
    eventSources.push(this);
  }

  emit(event: unknown) {
    this.onmessage?.call(
      this as unknown as EventSource,
      new MessageEvent('message', { data: JSON.stringify(event) }),
    );
  }
}

const services: Array<BookingService & { formattedPrice: string }> = [
  {
    id: 'svc-discovery',
    slug: 'discovery-call',
    name: 'Discovery call',
    description: 'A short discovery call.',
    durationMinutes: 30,
    priceCents: 5000,
    bufferMinutes: 15,
    leadTimeHours: 6,
    category: 'consultation',
    formattedPrice: '£50',
  },
];

const availability: AvailabilityDay[] = [
  {
    date: '2026-05-18',
    label: '18 May',
    weekday: 'Mon',
    blocked: false,
    timezone: 'Europe/London',
    slots: [
      {
        id: 'slot-live',
        startsAt: '2026-05-18T09:00:00.000Z',
        localTime: '10:00',
        serviceSlug: 'discovery-call',
        status: 'available',
        room: 'Room 1',
      },
    ],
  },
];

describe('BookingWidget', () => {
  afterEach(() => {
    cleanup();
    eventSources.length = 0;
    vi.unstubAllGlobals();
  });

  it('subscribes to live availability and applies slot snapshots', async () => {
    (globalThis as unknown as { EventSource: typeof MockEventSource }).EventSource = MockEventSource;

    render(<BookingWidget services={services} availability={availability} />);

    expect(eventSources[0]?.url).toBe('/api/bookings/public/availability/stream?service=discovery-call');

    eventSources[0]!.emit({
      type: 'snapshot',
      serviceSlug: 'discovery-call',
      availability: [
        {
          ...availability[0],
          slots: [{ ...availability[0]!.slots[0]!, status: 'booked' }],
        },
      ],
      at: '2026-05-12T10:00:00.000Z',
    });

    await waitFor(() => {
      expect(screen.getByText('Mon - booked')).toBeInTheDocument();
    });
  });

  it('submits editable customer details to the public booking API', async () => {
    (globalThis as unknown as { EventSource: typeof MockEventSource }).EventSource = MockEventSource;
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: { message: 'Stop before redirect' } }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<BookingWidget services={services} availability={availability} />);

    fireEvent.click(screen.getByRole('button', { name: /10:00/i }));
    fireEvent.change(screen.getByLabelText('Customer name'), {
      target: { value: 'Ada Buyer' },
    });
    fireEvent.change(screen.getByLabelText('Customer email'), {
      target: { value: 'ada@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Customer phone'), {
      target: { value: '+44 20 7946 0958' },
    });
    fireEvent.change(screen.getByLabelText('Customer timezone'), {
      target: { value: 'America/New_York' },
    });
    fireEvent.change(screen.getByLabelText('Appointment notes'), {
      target: { value: 'Please call the mobile number first.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/bookings/public/book',
        expect.objectContaining({
          body: JSON.stringify({
            serviceSlug: 'discovery-call',
            slotId: 'slot-live',
            customer: {
              name: 'Ada Buyer',
              email: 'ada@example.com',
              phone: '+44 20 7946 0958',
              timezone: 'America/New_York',
            },
            notes: 'Please call the mobile number first.',
          }),
        }),
      );
    });
  });

  it('does not submit when required customer details are empty', () => {
    (globalThis as unknown as { EventSource: typeof MockEventSource }).EventSource = MockEventSource;
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    render(<BookingWidget services={services} availability={availability} />);

    fireEvent.click(screen.getByRole('button', { name: /10:00/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(screen.getByText('Name, email, and timezone are required.')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('does not submit invalid customer details', () => {
    (globalThis as unknown as { EventSource: typeof MockEventSource }).EventSource = MockEventSource;
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    render(<BookingWidget services={services} availability={availability} />);

    fireEvent.click(screen.getByRole('button', { name: /10:00/i }));
    fireEvent.change(screen.getByLabelText('Customer name'), {
      target: { value: 'A' },
    });
    fireEvent.change(screen.getByLabelText('Customer email'), {
      target: { value: 'ada@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Customer timezone'), {
      target: { value: 'Europe/London' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));
    expect(screen.getByText('Enter at least 2 characters for the customer name.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Customer name'), {
      target: { value: 'Ada Buyer' },
    });
    fireEvent.change(screen.getByLabelText('Customer email'), {
      target: { value: 'ada' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Customer email'), {
      target: { value: 'ada@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Customer timezone'), {
      target: { value: 'Mars/Base' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));
    expect(screen.getByText('Enter a valid IANA timezone, for example Europe/London.')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
