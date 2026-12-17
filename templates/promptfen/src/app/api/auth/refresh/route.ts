import { NextRequest } from 'next/server';
import { refreshSession } from '@/lib/auth/session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getRefreshTokenFromCookie, setRefreshTokenCookie } from '@/lib/auth/cookie';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.sessionRefresh, 'auth:refresh');
    if (limited) return limited;

    // Read refresh token exclusively from httpOnly cookie — never from the request body.
    // API clients should use API keys (via get-session.ts) instead of refresh tokens.
    const refreshToken = getRefreshTokenFromCookie(request);

    if (!refreshToken || typeof refreshToken !== 'string' || refreshToken.length > 512) {
      return Response.json(
        { error: { code: 'UNAUTHORIZED', message: 'No refresh token provided' } },
        { status: 401 },
      );
    }

    // getClientIp returns the literal 'unknown' when no IP header is present;
    // pass undefined in that case so refreshSession falls back to the prior
    // session row instead of overwriting with a useless string.
    const clientIp = getClientIp(request);
    const tokens = await refreshSession(refreshToken, {
      userAgent: request.headers.get('user-agent') ?? undefined,
      ipAddress: clientIp === 'unknown' ? undefined : clientIp,
    });

    const response = jsonResponse({ accessToken: tokens.accessToken });
    setRefreshTokenCookie(response, tokens.refreshToken);
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
