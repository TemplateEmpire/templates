/**
 * GET /api/account/security/sessions — list the caller's own sessions.
 *
 * Phase 4 B7. Self-scoped: any authenticated user can read THEIR sessions,
 * with no admin permission required. Distinct from
 * `/api/admin/users/[id]/sessions` (admin-only, security:read).
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireSession } from '@/lib/auth/get-session';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { listOwnSessions } from '@/services/account-security.service';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'account:security:sessions',
    );
    if (limited) return limited;

    const session = await requireSession(request);
    // We cannot derive the *current* sessionId from a Bearer-only access
    // token (it carries userId/role only); so `current` is always false
    // unless the client passes a hint header. Developers wiring cookie-based
    // sessions can override this.
    const currentHint = request.headers.get('x-current-session-id');
    const items = await listOwnSessions(session.userId, currentHint);
    return jsonResponse({ items });
  } catch (error) {
    return handleApiError(error, request);
  }
}
