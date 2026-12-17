import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth/get-session';
import { blockBookingDate } from '@/lib/booking/service';

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const blockedDate = await blockBookingDate(await request.json());
    return jsonResponse({ blockedDate }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
