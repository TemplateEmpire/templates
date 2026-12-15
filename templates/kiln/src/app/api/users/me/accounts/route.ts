import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getConnectedAccounts } from '@/services/user.service';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'users:accounts');
    if (limited) return limited;
    const session = await requireSession(request);
    const result = await getConnectedAccounts(session.userId);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
