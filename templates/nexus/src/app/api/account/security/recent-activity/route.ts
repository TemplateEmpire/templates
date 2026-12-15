/**
 * GET /api/account/security/recent-activity — last 10 login events for the
 * caller (login / login_failed / logout / password change|reset).
 *
 * Phase 4 B7. Self-scoped — any authenticated user. Filtered to the
 * auth-related action set; non-auth audit rows tied to the same user
 * (e.g. profile updates) are not exposed via this endpoint.
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireSession } from '@/lib/auth/get-session';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { listOwnRecentLoginActivity } from '@/services/account-security.service';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'account:security:activity',
    );
    if (limited) return limited;

    const session = await requireSession(request);
    const items = await listOwnRecentLoginActivity(session.userId, 10);
    return jsonResponse({ items });
  } catch (error) {
    return handleApiError(error, request);
  }
}
