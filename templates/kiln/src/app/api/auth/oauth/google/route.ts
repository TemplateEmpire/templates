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

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';

export async function GET(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowOAuth) notFound();
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.auth, 'auth:oauth:google:start');
    if (limited) return limited;

    if (!GOOGLE_CLIENT_ID) {
      throw new AppError('OAUTH_NOT_CONFIGURED', 'Google OAuth is not configured', 501);
    }

    const redirectUri = request.nextUrl.searchParams.get('redirect_uri');
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    const callbackUrl = `${appUrl}/api/auth/oauth/google/callback`;

    // Bind state to the originating browser's session + a one-shot nonce so an
    // attacker cannot reuse a state token in a victim's browser (account-
    // takeover via OAuth link). See `computeOAuthBinding` for the model.
    const refreshCookie = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
    const nonce = generateOAuthNonce();
    const binding = computeOAuthBinding(refreshCookie, nonce);
    const state = generateOAuthState(binding);

    const params = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: callbackUrl,
      response_type: 'code',
      scope: 'email profile',
      state,
      access_type: 'offline',
      prompt: 'consent',
    });

    // Pass through redirect_uri in state if it's a safe relative path
    if (
      redirectUri &&
      redirectUri.startsWith('/') &&
      !redirectUri.startsWith('//') &&
      !redirectUri.includes('://')
    ) {
      params.set('state', `${state}|${redirectUri}`);
    }

    const response = NextResponse.redirect(`${GOOGLE_AUTH_URL}?${params.toString()}`, 302);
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
