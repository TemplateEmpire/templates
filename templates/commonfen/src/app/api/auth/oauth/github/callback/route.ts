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

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;
const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';
const GITHUB_API_URL = 'https://api.github.com';

// Clears the per-provider one-shot nonce cookie. See google/callback for rationale.
function clearGithubNonce(response: NextResponse): NextResponse {
  response.cookies.set(oauthNonceCookieName('github'), '', {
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

    // Recompute the per-request binding from cookies set at /api/auth/oauth/github.
    // See google/callback for the threat model — same defence applies here.
    const refreshCookieRaw = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
    const oauthNonce = request.cookies.get(oauthNonceCookieName('github'))?.value;
    const binding = computeOAuthBinding(refreshCookieRaw, oauthNonce);
    if (!verifyOAuthState(state, binding)) {
      throw new AppError('OAUTH_STATE_MISMATCH', 'State parameter mismatch', 400);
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

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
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
        return clearGithubNonce(jsonResponse({ link: linkResult.kind, user: { id: session.userId } }));
      }
      const settingsBase = safeRedirect(redirectUri, '/settings');
      const sep = settingsBase.includes('?') ? '&' : '?';
      const flag =
        linkResult.kind === 'linked'
          ? `${sep}linked=github`
          : linkResult.kind === 'already_linked_to_self'
            ? `${sep}linked=github-already`
            : `${sep}error=OAUTH_ALREADY_LINKED_TO_OTHER&provider=github`;
      return clearGithubNonce(NextResponse.redirect(settingsBase + flag));
    }

    // ── Sign-in path: not signed in — resolve to existing/new account
    const result = await resolveOAuthAccount(profile, {
      userAgent: request.headers.get('user-agent') ?? undefined,
      ipAddress: getClientIp(request),
    });

    const { refreshToken, ...rest } = result;

    // Check Accept header
    const accept = request.headers.get('accept') ?? '';
    if (accept.includes('application/json')) {
      const response = jsonResponse(rest);
      setRefreshTokenCookie(response, refreshToken);
      return clearGithubNonce(response);
    }

    // Browser redirect: set refresh token as httpOnly cookie.
    // The access token is NOT passed in the URL — the client-side useAuth hook
    // will obtain it via silent refresh (POST /api/auth/refresh) using the cookie.
    const destination = safeRedirect(redirectUri, '/dashboard');
    const response = NextResponse.redirect(destination);
    setRefreshTokenCookie(response, refreshToken);
    return clearGithubNonce(response);
  } catch (error) {
    // API clients get JSON errors; browser flows get redirected to login with error
    const accept = request.headers.get('accept') ?? '';
    if (accept.includes('application/json')) {
      return clearGithubNonce(handleApiError(error, request));
    }
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    // Default unknown (non-AppError) failures to OAUTH_PROVIDER_ERROR so the
    // login page's friendly toast mapping fires for fetch/JSON/network errors.
    const code = error instanceof AppError ? error.code : 'OAUTH_PROVIDER_ERROR';
    return clearGithubNonce(NextResponse.redirect(`${appUrl}/login?error=${encodeURIComponent(code)}`));
  }
}
