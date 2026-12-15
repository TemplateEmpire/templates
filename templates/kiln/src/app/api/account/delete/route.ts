import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, readJsonBody } from '@/lib/api-utils';
import {
  getClientIp,
  rateLimitResponse,
  rateLimitUserResponse,
  RATE_LIMITS,
} from '@/lib/rate-limit';
import { clearRefreshTokenCookie } from '@/lib/auth/cookie';
import {
  assertAccountDeletionReauthenticated,
  requestAccountDeletion,
} from '@/services/account-deletion.service';

/**
 * POST /api/account/delete - right to erasure.
 *
 * Marks the account as pending deletion via `requestAccountDeletion`, revokes
 * active credentials, writes `account.deletion_requested`, and schedules
 * irreversible erasure after SITE_CONFIG.compliance.deletionGraceDays.
 *
 * Confirmation: requires `{ confirm: 'DELETE' }` and fresh account
 * reauthentication in the body.
 */
const deleteSchema = z.object({
  confirm: z.literal('DELETE'),
  password: z.string().min(1).max(256).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.auth, 'account:delete');
    if (limited) return limited;

    const session = await requireSession(request);
    const userLimited = await rateLimitUserResponse(
      session.userId,
      RATE_LIMITS.auth,
      'account:delete',
    );
    if (userLimited) return userLimited;

    const body = deleteSchema.parse(await readJsonBody(request));
    await assertAccountDeletionReauthenticated({
      userId: session.userId,
      sessionId: session.sessionId,
      password: body.password,
    });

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
