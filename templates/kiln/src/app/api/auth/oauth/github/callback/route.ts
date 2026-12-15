import { NextRequest, NextResponse } from 'next/server';
import { notFound } from 'next/navigation';
import {
  verifyOAuthState,
  resolveOAuthAccount,
  computeOAuthBinding,
  OAUTH_NONCE_COOKIE,
  type OAuthProfile,
} from '@/lib/auth/oauth';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { setRefreshTokenCookie, REFRESH_TOKEN_COOKIE } from '@/lib/auth/cookie';
import { validateRefreshToken } from '@/lib/auth/session';
import { assertFreshInteractiveSession } from '@/lib/auth/reauth';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { getClientIp, rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { SITE_CONFIG } from '@/lib/site-config';

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;
const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';
const GITHUB_API_URL = 'https://api.github.com';

export async function GET(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowOAuth) notFound();
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.auth, 'auth:oauth:github:callback');
    if (limited) return limited;

    if (!GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET) {
      throw new AppError('OAUTH_NOT_CONFIGURED', 'GitHub OAuth is not configured', 501);
    }

    const code = request.nextUrl.searchParams.get('code');
    const stateParam = request.nextUrl.searchParams.get('state');
    const error = request.nextUrl.searchParams.get('error');

    if (error) {
      throw new AppError('OAUTH_PROVIDER_ERROR', `GitHub OAuth error: ${String(error).slice(0, 100)}`, 400);
    }

    if (!code || !stateParam) {
      throw new AppError('OAUTH_PROVIDER_ERROR', 'Missing code or state parameter', 400);
    }

    // Verify CSRF state
    const stateParts = stateParam.split('|');
    const state = stateParts[0];
    if (!state) {
      throw new AppError('OAUTH_STATE_MISMATCH', 'Missing state token', 400);
    }
    const redirectUri = stateParts[1];

    // Recompute the per-request binding from cookies set at the start route.
    const refreshCookieRaw = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
    const oauthNonce = request.cookies.get(OAUTH_NONCE_COOKIE)?.value;
    const binding = computeOAuthBinding(refreshCookieRaw, oauthNonce);
    if (!verifyOAuthState(state, binding)) {
      throw new AppError('OAUTH_STATE_MISMATCH', 'State parameter mismatch', 400);
    }
    const linkSession = refreshCookieRaw ? await validateRefreshToken(refreshCookieRaw) : null;
    if (linkSession) {
      await assertFreshInteractiveSession({
        userId: linkSession.userId,
        sessionId: linkSession.sessionId,
        message: 'Sign in again before linking a GitHub account.',
      });
    }

    // Exchange code for token
    const tokenResponse = await fetch(GITHUB_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: GITHUB_CLIENT_ID,
        client_secret: GITHUB_CLIENT_SECRET,
        code,
      }),
    });

    if (!tokenResponse.ok) {
      throw new AppError('OAUTH_PROVIDER_ERROR', 'Failed to exchange code for token', 400);
    }

    const tokenData = await tokenResponse.json() as { access_token: string; error?: string };

    if (tokenData.error) {
      throw new AppError('OAUTH_PROVIDER_ERROR', `GitHub token error: ${tokenData.error}`, 400);
    }

    // Fetch user profile
    const [profileResponse, emailsResponse] = await Promise.all([
      fetch(`${GITHUB_API_URL}/user`, {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }),
      fetch(`${GITHUB_API_URL}/user/emails`, {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }),
    ]);

    if (!profileResponse.ok) {
      throw new AppError('OAUTH_PROVIDER_ERROR', 'Failed to fetch GitHub profile', 400);
    }

    const githubProfile = await profileResponse.json() as {
      id: number;
      login: string;
      name: string | null;
      avatar_url: string;
    };

    // Get primary verified email
    let email: string | undefined;
    if (emailsResponse.ok) {
      const emails = await emailsResponse.json() as Array<{
        email: string;
        primary: boolean;
        verified: boolean;
      }>;
      const primary = emails.find((e) => e.primary && e.verified);
      email = primary?.email ?? emails.find((e) => e.verified)?.email;
    }

    if (!email) {
      throw new AppError('OAUTH_EMAIL_NOT_PROVIDED', 'No verified email found on GitHub account', 400);
    }

    const profile: OAuthProfile = {
      provider: 'github',
      providerUserId: String(githubProfile.id),
      email,
      name: githubProfile.name ?? githubProfile.login,
      avatarUrl: githubProfile.avatar_url,
      username: githubProfile.login,
    };

    const result = await resolveOAuthAccount(profile, {
      userAgent: request.headers.get('user-agent') ?? undefined,
      ipAddress: getClientIp(request),
      linkUserId: linkSession?.userId,
      linkReauthenticated: Boolean(linkSession),
    });

    const { refreshToken, ...rest } = result;

    // Check Accept header
    const accept = request.headers.get('accept') ?? '';
    if (accept.includes('application/json')) {
      const response = jsonResponse(rest);
      setRefreshTokenCookie(response, refreshToken);
      return response;
    }

    // Browser redirect: set refresh token as httpOnly cookie.
    // The access token is NOT passed in the URL — the client-side useAuth hook
    // will obtain it via silent refresh (POST /api/auth/refresh) using the cookie.
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    // Validate redirect_uri: must be a relative path to prevent open-redirect token theft
    let destination = `${appUrl}/dashboard`;
    if (redirectUri) {
      if (redirectUri.startsWith('/') && !redirectUri.startsWith('//') && !redirectUri.includes('://')) {
        destination = `${appUrl}${redirectUri}`;
      } else {
        logger.warn({ redirectUri }, 'Rejected invalid OAuth redirect URI (possible open-redirect attempt)');
      }
    }
    const response = NextResponse.redirect(destination, 302);
    setRefreshTokenCookie(response, refreshToken);
    return response;
  } catch (error) {
    // API clients get JSON errors; browser flows get redirected to login with error
    const accept = request.headers.get('accept') ?? '';
    if (accept.includes('application/json')) {
      return handleApiError(error, request);
    }
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    // Default unknown (non-AppError) failures to OAUTH_PROVIDER_ERROR.
    const code = error instanceof AppError ? error.code : 'OAUTH_PROVIDER_ERROR';
    return NextResponse.redirect(`${appUrl}/login?error=${encodeURIComponent(code)}`, 302);
  }
}
