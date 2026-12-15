import { NextRequest } from 'next/server';
import { notFound } from 'next/navigation';
import { registerSchema } from '@/validators/auth.schema';
import { register } from '@/services/auth.service';
import { handleApiError, jsonResponse, readJsonBody } from '@/lib/api-utils';
import {
  rateLimitResponse,
  rateLimitSubjectResponse,
  RATE_LIMITS,
  getClientIp,
} from '@/lib/rate-limit';
import { setRefreshTokenCookie } from '@/lib/auth/cookie';
import { logAction } from '@/services/audit.service';
import { SITE_CONFIG } from '@/lib/site-config';

export async function POST(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowSelfRegistration) notFound();
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.auth, 'auth:register');
    if (limited) return limited;

    const body = await readJsonBody(request);
    const input = registerSchema.parse(body);
    const subjectLimited = await rateLimitSubjectResponse(
      input.email,
      RATE_LIMITS.auth,
      'auth:register',
    );
    if (subjectLimited) return subjectLimited;

    const { refreshToken, created, ...rest } = await register(input, {
      userAgent: request.headers.get('user-agent') ?? undefined,
      ipAddress: getClientIp(request),
    });

    // `created` is false when the email was already registered: the response
    // is intentionally identical to a fresh sign-up (anti-enumeration), so we
    // skip the audit row (its userId is a throwaway, not a real FK) and never
    // issue a session for a non-created account.
    if (created) {
      await logAction({
        userId: rest.user.id,
        action: 'user.register',
        ipAddress: getClientIp(request),
        userAgent: request.headers.get('user-agent'),
      });
    }

    const response = jsonResponse(rest, 201);
    if (created && refreshToken) {
      setRefreshTokenCookie(response, refreshToken);
    }
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
