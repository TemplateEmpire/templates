import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { analyticsPagesSchema } from '@/validators/analytics.schema';
import { getPages } from '@/services/analytics.service';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'analytics:pages');
    if (limited) return limited;
    const session = await requireSession(request);
    const params = analyticsPagesSchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    const result = await getPages(
      params.period,
      params.sort,
      params.order,
      params.page,
      params.limit,
      params.start,
      params.end,
      session.role === 'admin' ? undefined : { userId: session.userId },
    );
    return jsonResponse({ ...result });
  } catch (error) {
    return handleApiError(error, request);
  }
}
