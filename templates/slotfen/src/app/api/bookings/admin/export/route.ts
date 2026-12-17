import { NextRequest } from 'next/server';
import { handleApiError } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth/get-session';
import { exportBookingsCsv } from '@/lib/booking/service';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    return new Response(await exportBookingsCsv(), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="slotfen-bookings.csv"',
      },
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
