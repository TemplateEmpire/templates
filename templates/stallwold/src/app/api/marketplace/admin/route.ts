import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { getAdminMarketplace } from '@/services/marketplace.service';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:admin');
    if (limited) return limited;

    await requireAdmin(request);
    const data = await getAdminMarketplace();
    return jsonResponse(data);
  } catch (error) {
    return handleApiError(error, request);
  }
}
