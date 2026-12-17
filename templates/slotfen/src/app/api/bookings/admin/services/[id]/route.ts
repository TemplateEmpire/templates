import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth/get-session';
import { updateBookingService } from '@/lib/booking/service';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const service = await updateBookingService(id, await request.json());
    return jsonResponse({ service });
  } catch (error) {
    return handleApiError(error, request);
  }
}
