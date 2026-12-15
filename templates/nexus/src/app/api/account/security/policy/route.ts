/**
 * GET /api/account/security/policy — password policy + lockout summary
 * read from systemSettings.
 *
 * Phase 4 B7. Self-scoped (any authenticated user). Lets /security display
 * the active policy without leaking write access.
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireSession } from '@/lib/auth/get-session';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { getPasswordPolicySummary } from '@/services/account-security.service';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'account:security:policy',
    );
    if (limited) return limited;

    await requireSession(request);
    const policy = await getPasswordPolicySummary();
    return jsonResponse({ policy });
  } catch (error) {
    return handleApiError(error, request);
  }
}
