import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/get-session';
import { revokeRefreshToken, revokeSession } from '@/lib/auth/session';
import { clearRefreshTokenCookie, getRefreshTokenFromCookie } from '@/lib/auth/cookie';
import { logger } from '@/lib/logger';
import { logAction } from '@/services/audit.service';
import { getClientIp } from '@/lib/rate-limit';

function isCrossSiteBrowserRequest(request: NextRequest): boolean {
  return request.headers.get('sec-fetch-site') === 'cross-site';
}

export async function POST(request: NextRequest) {
  // RATE_LIMIT_EXEMPT: logout must clear the httpOnly refresh cookie unless the
  // browser explicitly marks the request as cross-site. Blocking normal logout
  // can trap a user in a stale-auth state, so this endpoint performs only
  // best-effort current-session revocation after clearing cookies.
  if (isCrossSiteBrowserRequest(request)) {
    return NextResponse.json(
      { error: { code: 'FORBIDDEN', message: 'Cross-site logout rejected' } },
      { status: 403 },
    );
  }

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
      await revokeRefreshToken(refreshToken);
      if (session?.sessionId) {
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
