import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, readJsonBody } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { AppError } from '@/lib/errors';
import { assertReauthenticated } from '@/lib/auth/reauth';
import { disconnectAccount } from '@/services/user.service';

const VALID_PROVIDERS = ['google', 'github'];

// Unlinking a provider is a sensitive credential change — accept the optional
// step-up password the same way account deletion does. Body may be empty for
// passwordless accounts (they reauthenticate via a recent interactive session).
const unlinkSchema = z.object({
  password: z.string().min(1).max(256).optional(),
});

interface RouteParams {
  params: Promise<{ provider: string }>;
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await requireSession(request);
    const limited = await rateLimitResponse(request, RATE_LIMITS.auth, `disconnect-oauth:${session.userId}`);
    if (limited) return limited;
    const { provider } = await params;

    if (!VALID_PROVIDERS.includes(provider)) {
      throw new AppError('VALIDATION_ERROR', `Invalid provider: ${provider}`, 400);
    }

    const { password } = unlinkSchema.parse(await readJsonBody(request).catch(() => ({})));
    await assertReauthenticated({
      userId: session.userId,
      sessionId: session.sessionId,
      password,
      passwordRequiredMessage: 'Current password is required to disconnect a provider.',
      freshSessionMessage: 'Sign in again before disconnecting a provider.',
    });

    const result = await disconnectAccount(session.userId, provider);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
