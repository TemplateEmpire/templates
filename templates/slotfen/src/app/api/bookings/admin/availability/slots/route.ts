import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth/get-session';
import { createBookingSlot } from '@/lib/booking/service';

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const slot = await createBookingSlot(await request.json());
    return jsonResponse({ slot }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
