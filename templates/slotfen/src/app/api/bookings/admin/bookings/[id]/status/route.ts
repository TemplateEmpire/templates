import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth/get-session';
import { updateBookingStatus } from '@/lib/booking/service';
import { NotFoundError } from '@/lib/errors';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdmin(request);
    const { id } = await params;
    const body = await request.json();
    const booking = await updateBookingStatus(id, { ...body, userId: session.userId });
    if (!booking) throw new NotFoundError('Booking', id);
    return jsonResponse({ booking });
  } catch (error) {
    return handleApiError(error, request);
  }
}
