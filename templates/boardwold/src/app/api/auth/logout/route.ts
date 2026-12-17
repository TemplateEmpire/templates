import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/get-session';
import { revokeRefreshToken, revokeSession } from '@/lib/auth/session';
import { clearRefreshTokenCookie, getRefreshTokenFromCookie } from '@/lib/auth/cookie';
import { logger } from '@/lib/logger';
import { logAction } from '@/services/audit.service';
import { getClientIp } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  // RATE_LIMIT_EXEMPT: logout must always clear the httpOnly refresh cookie.
  // Blocking logout can trap a user in a stale-auth state, so this endpoint
  // performs only best-effort current-session revocation after clearing cookies.
  // Always clear the refresh cookie first — even if the bearer token is
  // expired or missing.  This prevents "unable to log out" states where
  // the access token has expired but the httpOnly refresh cookie persists.
  const response = NextResponse.json({ data: { message: 'Logged out successfully' } });
  clearRefreshTokenCookie(response);

  // Best-effort session revocation — if we can identify the user, revoke
  // only the current session. Browser clients usually supply the refresh
  // cookie; API clients may only supply a bearer token carrying sessionId.
  try {
    const refreshToken = getRefreshTokenFromCookie(request);
    const session = await getSession(request);
    if (session) {
      await logAction({
        userId: session.userId,
        action: 'user.logout',
        ipAddress: getClientIp(request),
        userAgent: request.headers.get('user-agent'),
      });
    }
    if (refreshToken) {
      const revoked = await revokeRefreshToken(refreshToken);
      if (!revoked && session?.sessionId) {
        await revokeSession(session.sessionId);
      }
    } else if (session?.sessionId) {
      await revokeSession(session.sessionId);
    }
  } catch (err) {
    logger.warn({ err }, 'Could not revoke current server session during logout');
  }

  return response;
}
