import { NextRequest } from 'next/server';
import { loginSchema } from '@/validators/auth.schema';
import { login } from '@/services/auth.service';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { setRefreshTokenCookie } from '@/lib/auth/cookie';
import { logAction } from '@/services/audit.service';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.auth, 'auth:login');
    if (limited) return limited;

    const body = await request.json();
    const input = loginSchema.parse(body);

    const { refreshToken, ...rest } = await login(input, {
      userAgent: request.headers.get('user-agent') ?? undefined,
      ipAddress: getClientIp(request),
    });

    await logAction({
      userId: rest.user.id,
      action: 'user.login',
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    const response = jsonResponse(rest);
    setRefreshTokenCookie(response, refreshToken);
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
