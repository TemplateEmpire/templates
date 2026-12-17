import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getClientIp, rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { clearRefreshTokenCookie } from '@/lib/auth/cookie';
import { requestAccountDeletion } from '@/services/account-deletion.service';

/**
 * POST /api/account/delete - compliance scaffold #15 (right to erasure).
 *
 * Soft-deletes the user via `requestAccountDeletion`: anonymises PII,
 * revokes sessions immediately, writes `account.deletion_requested`, and
 * schedules hard deletion after SITE_CONFIG.compliance.deletionGraceDays.
 *
 * Confirmation: requires `{ confirm: 'DELETE' }` in the body.
 */
const deleteSchema = z.object({
  confirm: z.literal('DELETE'),
});

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.auth, 'account:delete');
    if (limited) return limited;

    const session = await requireSession(request);
    deleteSchema.parse(await request.json());

    const result = await requestAccountDeletion({
      userId: session.userId,
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    const response = jsonResponse(result);
    clearRefreshTokenCookie(response);
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
