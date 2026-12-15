import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { dashboardChartSchema } from '@/validators/dashboard.schema';
import { getChartData } from '@/services/dashboard.service';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'dashboard:chart');
    if (limited) return limited;
    await requireAdmin(request);
    const params = dashboardChartSchema.parse(
      Object.fromEntries(request.nextUrl.searchParams),
    );
    return jsonResponse(await getChartData(params.period));
  } catch (error) {
    return handleApiError(error, request);
  }
}
