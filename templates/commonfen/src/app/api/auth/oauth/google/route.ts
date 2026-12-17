import { NextRequest, NextResponse } from 'next/server';
import { notFound } from 'next/navigation';
import {
  generateOAuthState,
  generateOAuthNonce,
  computeOAuthBinding,
  oauthNonceCookieName,
  OAUTH_NONCE_TTL_MS,
} from '@/lib/auth/oauth';
import { REFRESH_TOKEN_COOKIE } from '@/lib/auth/cookie';
import { handleApiError } from '@/lib/api-utils';
import { SITE_CONFIG } from '@/lib/site-config';

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';

export async function GET(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowOAuth) notFound();
  try {
    const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
    if (!GOOGLE_CLIENT_ID) {
      // Friendly redirect back to /login with a query param so the page can
      // surface a toast — beats a raw JSON 501 in the buyer's browser.
      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
      return NextResponse.redirect(`${appUrl}/login?oauth=not-configured&provider=google`);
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
      scope: 'openid email profile',
      state,
      access_type: 'offline',
      prompt: 'consent',
    });

    if (
      redirectUri &&
      redirectUri.startsWith('/') &&
      !redirectUri.startsWith('//') &&
      !redirectUri.includes('://')
    ) {
      params.set('state', `${state}|${redirectUri}`);
    }

    const response = NextResponse.redirect(`${GOOGLE_AUTH_URL}?${params.toString()}`);
    response.cookies.set(oauthNonceCookieName('google'), nonce, {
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
