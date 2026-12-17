import { NextRequest, NextResponse } from 'next/server';
import { notFound } from 'next/navigation';
import {
  verifyOAuthState,
  resolveOAuthAccount,
  linkOAuthToUser,
  computeOAuthBinding,
  oauthNonceCookieName,
  type OAuthProfile,
} from '@/lib/auth/oauth';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { setRefreshTokenCookie, REFRESH_TOKEN_COOKIE } from '@/lib/auth/cookie';
import { validateRefreshToken } from '@/lib/auth/session';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { getClientIp } from '@/lib/rate-limit';
import { SITE_CONFIG } from '@/lib/site-config';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v2/userinfo';

// Clears the per-provider one-shot nonce cookie. Called on every response path
// (success, link mismatch, error redirect) so a consumed nonce cannot linger
// to its 10-minute TTL and be reused.
function clearGoogleNonce(response: NextResponse): NextResponse {
  response.cookies.set(oauthNonceCookieName('google'), '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}

export async function GET(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowOAuth) notFound();
  try {
    if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
      throw new AppError('OAUTH_NOT_CONFIGURED', 'Google OAuth is not configured', 501);
    }

    const code = request.nextUrl.searchParams.get('code');
    const stateParam = request.nextUrl.searchParams.get('state');
    const error = request.nextUrl.searchParams.get('error');

    if (error) {
      throw new AppError('OAUTH_PROVIDER_ERROR', `Google OAuth error: ${String(error).slice(0, 100)}`, 400);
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

    // Recompute the per-request binding from cookies set at /api/auth/oauth/google.
    // If the attacker forged a state in their own browser, the nonce cookie
    // (and refresh cookie) will not match in the victim's browser, so the HMAC
    // verification fails and the link/sign-in is refused.
    const refreshCookieRaw = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
    const oauthNonce = request.cookies.get(oauthNonceCookieName('google'))?.value;
    const binding = computeOAuthBinding(refreshCookieRaw, oauthNonce);
    if (!verifyOAuthState(state, binding)) {
      throw new AppError('OAUTH_STATE_MISMATCH', 'State parameter mismatch', 400);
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

    const tokenData = await tokenResponse.json() as { access_token: string };

    // Fetch user profile
    const profileResponse = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!profileResponse.ok) {
      throw new AppError('OAUTH_PROVIDER_ERROR', 'Failed to fetch Google profile', 400);
    }

    const googleProfile = await profileResponse.json() as {
      id: string;
      email: string;
      name: string;
      picture?: string;
    };

    const profile: OAuthProfile = {
      provider: 'google',
      providerUserId: googleProfile.id,
      email: googleProfile.email,
      name: googleProfile.name,
      avatarUrl: googleProfile.picture,
    };

    // Validate redirect_uri: must be a relative path to prevent open-redirect token theft
    const safeRedirect = (uri: string | undefined, fallback: string): string => {
      if (uri && uri.startsWith('/') && !uri.startsWith('//') && !uri.includes('://')) {
        return `${appUrl}${uri}`;
      }
      if (uri) {
        logger.warn({ redirectUri: uri }, 'Rejected invalid OAuth redirect URI (possible open-redirect attempt)');
      }
      return `${appUrl}${fallback}`;
    };

    // ── Link path: user is already signed in (came from Settings → Connect)
    const session = refreshCookieRaw ? await validateRefreshToken(refreshCookieRaw) : null;
    if (session) {
      const linkResult = await linkOAuthToUser(session.userId, profile);
      const accept = request.headers.get('accept') ?? '';
      if (accept.includes('application/json')) {
        return clearGoogleNonce(jsonResponse({ link: linkResult.kind, user: { id: session.userId } }));
      }
      const settingsBase = safeRedirect(redirectUri, '/settings');
      const sep = settingsBase.includes('?') ? '&' : '?';
      const flag =
        linkResult.kind === 'linked'
          ? `${sep}linked=google`
          : linkResult.kind === 'already_linked_to_self'
            ? `${sep}linked=google-already`
            : `${sep}error=OAUTH_ALREADY_LINKED_TO_OTHER&provider=google`;
      return clearGoogleNonce(NextResponse.redirect(settingsBase + flag));
    }

    // ── Sign-in path: not signed in — resolve to existing/new account
    const result = await resolveOAuthAccount(profile, {
      userAgent: request.headers.get('user-agent') ?? undefined,
      ipAddress: getClientIp(request),
    });

    const { refreshToken, ...rest } = result;

    // Check Accept header — API clients get JSON, browsers get redirect
    const accept = request.headers.get('accept') ?? '';
    if (accept.includes('application/json')) {
      const response = jsonResponse(rest);
      setRefreshTokenCookie(response, refreshToken);
      return clearGoogleNonce(response);
    }

    // Browser redirect: set refresh token as httpOnly cookie.
    // The access token is NOT passed in the URL — the client-side useAuth hook
    // will obtain it via silent refresh (POST /api/auth/refresh) using the cookie.
    const destination = safeRedirect(redirectUri, '/dashboard');
    const response = NextResponse.redirect(destination);
    setRefreshTokenCookie(response, refreshToken);
    return clearGoogleNonce(response);
  } catch (error) {
    // API clients get JSON errors; browser flows get redirected to login with error
    const accept = request.headers.get('accept') ?? '';
    if (accept.includes('application/json')) {
      return clearGoogleNonce(handleApiError(error, request));
    }
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    // Default unknown (non-AppError) failures to OAUTH_PROVIDER_ERROR so the
    // login page's friendly toast mapping fires for fetch/JSON/network errors.
    const code = error instanceof AppError ? error.code : 'OAUTH_PROVIDER_ERROR';
    return clearGoogleNonce(NextResponse.redirect(`${appUrl}/login?error=${encodeURIComponent(code)}`));
  }
}
