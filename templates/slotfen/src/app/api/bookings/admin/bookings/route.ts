import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth/get-session';
import { listBookings } from '@/lib/booking/service';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    return jsonResponse({ bookings: await listBookings(request.nextUrl.searchParams.get('status') ?? undefined) });
  } catch (error) {
    return handleApiError(error, request);
  }
}
