import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth/get-session';
import { getBookingAnalytics } from '@/lib/booking/service';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    return jsonResponse({ analytics: await getBookingAnalytics() });
  } catch (error) {
    return handleApiError(error, request);
  }
}
