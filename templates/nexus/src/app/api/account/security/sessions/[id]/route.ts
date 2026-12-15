/**
 * DELETE /api/account/security/sessions/[id] — revoke one of the caller's
 * own sessions.
 *
 * Phase 4 B7. Self-scoped (no admin permission required). The service
 * scopes the DELETE by user_id, so even if a user passes another user's
 * session id, nothing happens.
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireSession } from '@/lib/auth/get-session';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { revokeOwnSession } from '@/services/account-security.service';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'account:security:sessions:delete',
    );
    if (limited) return limited;

    const session = await requireSession(request);
    const { id } = await context.params;

    await revokeOwnSession(session.userId, id, {
      ipAddress: request.headers.get('x-forwarded-for') ?? undefined,
      userAgent: request.headers.get('user-agent') ?? undefined,
    });
    return jsonResponse({ ok: true });
  } catch (error) {
    return handleApiError(error, request);
  }
}
