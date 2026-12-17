import { NextRequest } from 'next/server';
import {
  bookingAvailabilityChannel,
  listAvailability,
  publishBookingAvailabilityEvent,
  type BookingAvailabilityEvent,
} from '@/lib/booking/service';
import { createSSEResponse } from '@/lib/events/sse';

export async function GET(request: NextRequest) {
  const service = request.nextUrl.searchParams.get('service') ?? undefined;

  return createSSEResponse<BookingAvailabilityEvent>({
    channel: bookingAvailabilityChannel(service),
    signal: request.signal,
    onConnect: async () => {
      publishBookingAvailabilityEvent({
        type: 'snapshot',
        serviceSlug: service,
        availability: await listAvailability(service),
        at: new Date().toISOString(),
      });
    },
  });
}
