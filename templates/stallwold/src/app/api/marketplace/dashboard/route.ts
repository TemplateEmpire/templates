import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { getMarketplaceDashboard } from '@/services/marketplace.service';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:dashboard');
    if (limited) return limited;

    const session = await requireSession(request);
    const data = await getMarketplaceDashboard(session.userId);
    return jsonResponse(data);
  } catch (error) {
    return handleApiError(error, request);
  }
}
