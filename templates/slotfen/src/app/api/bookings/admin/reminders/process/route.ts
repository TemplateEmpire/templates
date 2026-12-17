import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth/get-session';
import { processDueBookingReminders } from '@/lib/booking/service';

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const body = await request.json().catch(() => ({})) as { now?: string; limit?: number };
    return jsonResponse(await processDueBookingReminders({
      now: body.now,
      limit: body.limit,
    }));
  } catch (error) {
    return handleApiError(error, request);
  }
}
