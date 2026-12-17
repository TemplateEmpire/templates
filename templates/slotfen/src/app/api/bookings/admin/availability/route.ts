import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth/get-session';
import { listAvailability } from '@/lib/booking/service';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    return jsonResponse({ availability: await listAvailability() });
  } catch (error) {
    return handleApiError(error, request);
  }
}
