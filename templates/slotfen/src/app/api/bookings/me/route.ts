import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireSession } from '@/lib/auth/get-session';
import { listCustomerBookings } from '@/lib/booking/service';

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const bookings = await listCustomerBookings({ userId: session.userId });
    return jsonResponse({ bookings });
  } catch (error) {
    return handleApiError(error, request);
  }
}
