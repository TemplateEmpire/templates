import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth/get-session';
import { addAdminNote } from '@/lib/booking/service';
import { AppError } from '@/lib/errors';

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const booking = await addAdminNote(await request.json());
    if (!booking) throw new AppError('NOT_FOUND', 'Booking not found', 404);
    return jsonResponse({ booking });
  } catch (error) {
    return handleApiError(error, request);
  }
}
