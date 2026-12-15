import { NextRequest, NextResponse } from 'next/server';
import { notFound } from 'next/navigation';
import {
  generateOAuthState,
  generateOAuthNonce,
  computeOAuthBinding,
  OAUTH_NONCE_COOKIE,
  OAUTH_NONCE_TTL_MS,
} from '@/lib/auth/oauth';
import { REFRESH_TOKEN_COOKIE } from '@/lib/auth/cookie';
import { handleApiError } from '@/lib/api-utils';
import { AppError } from '@/lib/errors';
import { SITE_CONFIG } from '@/lib/site-config';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_AUTH_URL = 'https://github.com/login/oauth/authorize';

export async function GET(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowOAuth) notFound();
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.auth, 'auth:oauth:github:start');
    if (limited) return limited;

    if (!GITHUB_CLIENT_ID) {
      throw new AppError('OAUTH_NOT_CONFIGURED', 'GitHub OAuth is not configured', 501);
    }

    const redirectUri = request.nextUrl.searchParams.get('redirect_uri');
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    const callbackUrl = `${appUrl}/api/auth/oauth/github/callback`;

    const refreshCookie = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
    const nonce = generateOAuthNonce();
    const binding = computeOAuthBinding(refreshCookie, nonce);
    const state = generateOAuthState(binding);

    const params = new URLSearchParams({
      client_id: GITHUB_CLIENT_ID,
      redirect_uri: callbackUrl,
      scope: 'read:user user:email',
      state,
    });

    // Pass through redirect_uri in state if it's a safe relative path
    if (redirectUri && redirectUri.startsWith('/') && !redirectUri.startsWith('//') && !redirectUri.includes('://')) {
      params.set('state', `${state}|${redirectUri}`);
    }

    const response = NextResponse.redirect(`${GITHUB_AUTH_URL}?${params.toString()}`, 302);
    response.cookies.set(OAUTH_NONCE_COOKIE, nonce, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: Math.floor(OAUTH_NONCE_TTL_MS / 1000),
    });
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
