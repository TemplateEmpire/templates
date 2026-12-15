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

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v2/userinfo';

export async function GET(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowOAuth) notFound();
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.auth,
      'auth:oauth:google:callback',
    );
    if (limited) return limited;

    if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
      throw new AppError('OAUTH_NOT_CONFIGURED', 'Google OAuth is not configured', 501);
    }

    const code = request.nextUrl.searchParams.get('code');
    const stateParam = request.nextUrl.searchParams.get('state');
    const error = request.nextUrl.searchParams.get('error');

    if (error) {
      throw new AppError(
        'OAUTH_PROVIDER_ERROR',
        `Google OAuth error: ${String(error).slice(0, 100)}`,
        400,
      );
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
    const redirectUri = stateParts[1]; // Optional post-login redirect

    // Recompute the per-request binding from cookies set at the start route.
    // Closes the account-takeover-via-link vector — see lib/auth/oauth/index.ts.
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
        message: 'Sign in again before linking a Google account.',
      });
    }

    // Exchange code for tokens
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    const callbackUrl = `${appUrl}/api/auth/oauth/google/callback`;

    const tokenResponse = await fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: callbackUrl,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenResponse.ok) {
      throw new AppError('OAUTH_PROVIDER_ERROR', 'Failed to exchange code for token', 400);
    }

    const tokenData = (await tokenResponse.json()) as { access_token: string };

    // Fetch user profile
    const profileResponse = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!profileResponse.ok) {
      throw new AppError('OAUTH_PROVIDER_ERROR', 'Failed to fetch Google profile', 400);
    }

    const googleProfile = (await profileResponse.json()) as {
      id: string;
      email: string;
      verified_email?: boolean;
      email_verified?: boolean;
      name: string;
      picture?: string;
    };

    const emailVerified = googleProfile.verified_email ?? googleProfile.email_verified ?? false;
    if (!emailVerified) {
      throw new AppError(
        'OAUTH_EMAIL_NOT_PROVIDED',
        'No verified email found on Google account',
        400,
      );
    }

    const profile: OAuthProfile = {
      provider: 'google',
      providerUserId: googleProfile.id,
      email: googleProfile.email,
      emailVerified,
      name: googleProfile.name,
      avatarUrl: googleProfile.picture,
    };

    const result = await resolveOAuthAccount(profile, {
      userAgent: request.headers.get('user-agent') ?? undefined,
      ipAddress: getClientIp(request),
      linkUserId: linkSession?.userId,
      linkReauthenticated: Boolean(linkSession),
    });

    const { refreshToken, ...rest } = result;

    // Check Accept header — API clients get JSON, browsers get redirect
    const accept = request.headers.get('accept') ?? '';
    if (accept.includes('application/json')) {
      const response = jsonResponse(rest);
      setRefreshTokenCookie(response, refreshToken);
      return response;
    }

    // Browser redirect: set refresh token as httpOnly cookie.
    // The access token is NOT passed in the URL — the client-side useAuth hook
    // will obtain it via silent refresh (POST /api/auth/refresh) using the cookie.
    // Validate redirect_uri: must be a relative path to prevent open-redirect token theft
    let destination = `${appUrl}/dashboard`;
    if (redirectUri) {
      if (
        redirectUri.startsWith('/') &&
        !redirectUri.startsWith('//') &&
        !redirectUri.includes('://')
      ) {
        destination = `${appUrl}${redirectUri}`;
      } else {
        logger.warn(
          { redirectUri },
          'Rejected invalid OAuth redirect URI (possible open-redirect attempt)',
        );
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
    // Default unknown (non-AppError) failures to OAUTH_PROVIDER_ERROR so the
    // login page's friendly toast mapping fires for fetch/JSON/network errors.
    const code = error instanceof AppError ? error.code : 'OAUTH_PROVIDER_ERROR';
    return NextResponse.redirect(`${appUrl}/login?error=${encodeURIComponent(code)}`, 302);
  }
}
