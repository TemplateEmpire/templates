import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { dashboardActivitySchema } from '@/validators/dashboard.schema';
import { getActivity } from '@/services/dashboard.service';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'dashboard:activity');
    if (limited) return limited;
    await requireAdmin(request);
    const params = dashboardActivitySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams),
    );
    const result = await getActivity(params.limit, params.cursor);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
