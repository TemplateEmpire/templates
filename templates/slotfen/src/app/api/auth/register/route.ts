import { NextRequest } from 'next/server';
import { notFound } from 'next/navigation';
import { registerSchema } from '@/validators/auth.schema';
import { register } from '@/services/auth.service';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { setRefreshTokenCookie } from '@/lib/auth/cookie';
import { logAction } from '@/services/audit.service';
import { SITE_CONFIG } from '@/lib/site-config';

export async function POST(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowSelfRegistration) notFound();
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.auth, 'auth:register');
    if (limited) return limited;

    const body = await request.json();
    const input = registerSchema.parse(body);

    const { refreshToken, ...rest } = await register(input, {
      userAgent: request.headers.get('user-agent') ?? undefined,
      ipAddress: getClientIp(request),
    });

    await logAction({
      userId: rest.user.id,
      action: 'user.register',
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    const response = jsonResponse(rest, 201);
    setRefreshTokenCookie(response, refreshToken);
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
