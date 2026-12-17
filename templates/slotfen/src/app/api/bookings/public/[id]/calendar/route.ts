import { NextRequest, NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-utils';
import { getPublicBooking } from '@/lib/booking/service';
import { SITE_CONFIG } from '@/lib/site-config';

function escapeIcs(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function toIcsDate(value: string): string {
  return new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const token = request.nextUrl.searchParams.get('token');
    const booking = await getPublicBooking(id, token);
    if (!booking) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Booking not found' } },
        { status: 404 },
      );
    }

    const startsAt = new Date(booking.startsAt);
    const endsAt = new Date(startsAt.getTime() + (booking.service?.durationMinutes ?? 30) * 60_000);
    const body = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      `PRODID:-//${escapeIcs(SITE_CONFIG.productName)}//Slotfen//EN`,
      'BEGIN:VEVENT',
      `UID:${escapeIcs(booking.id)}@${escapeIcs(new URL(SITE_CONFIG.urls.home).hostname)}`,
      `DTSTAMP:${toIcsDate(new Date().toISOString())}`,
      `DTSTART:${toIcsDate(startsAt.toISOString())}`,
      `DTEND:${toIcsDate(endsAt.toISOString())}`,
      `SUMMARY:${escapeIcs(booking.service?.name ?? 'Booking')}`,
      `DESCRIPTION:${escapeIcs(`Booking for ${booking.customerName}`)}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    return new Response(body, {
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `attachment; filename="slotfen-${booking.id}.ics"`,
      },
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
