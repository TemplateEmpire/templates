import { NextRequest, NextResponse } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { reschedulePublicBooking } from '@/lib/booking/service';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const token = typeof body?.token === 'string'
      ? body.token
      : request.nextUrl.searchParams.get('token');
    const booking = await reschedulePublicBooking(id, token, body);
    if (!booking) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Invalid booking management token' } },
        { status: 403 },
      );
    }
    return jsonResponse({ booking });
  } catch (error) {
    if (error instanceof Error && ['SLOT_UNAVAILABLE', 'DAILY_LIMIT_REACHED'].includes(error.message)) {
      return NextResponse.json({ error: { code: error.message, message: 'Selected slot is unavailable' } }, { status: 409 });
    }
    return handleApiError(error, request);
  }
}
