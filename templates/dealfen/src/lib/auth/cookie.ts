import { NextRequest, NextResponse } from 'next/server';
import { parseDurationMs } from '@/lib/duration';

export const REFRESH_TOKEN_COOKIE = 'refreshToken';

const isProduction = process.env.NODE_ENV === 'production';

/**
 * Set the refresh token as an httpOnly cookie on the response.
 * Cookie path is '/' so server-side layouts (e.g. dashboard) can read it
 * for auth checks. httpOnly prevents client-side JS access regardless.
 * secure is environment-aware: true in production, false in development
 * to ensure cookies work on http://localhost across all browsers.
 *
 * sameSite is intentionally 'lax' (not 'strict'): the OAuth callback returns
 * the user from the provider via a top-level cross-site GET, and 'strict'
 * would strip the cookie on that hop and break the link-from-settings flow.
 * 'lax' still prevents the cookie from being attached to typical cross-site
 * subrequests (POST/XHR/fetch), so combined with httpOnly the practical CSRF
 * surface is small. Do not tighten without re-testing OAuth.
 */
export function setRefreshTokenCookie(response: NextResponse, token: string): void {
  response.cookies.set(REFRESH_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: Math.floor(parseDurationMs(process.env.JWT_REFRESH_TOKEN_EXPIRY ?? '7d') / 1000),
  });
}

/**
 * Clear the refresh token cookie (used on logout).
 */
export function clearRefreshTokenCookie(response: NextResponse): void {
  response.cookies.set(REFRESH_TOKEN_COOKIE, '', {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

/**
 * Read the refresh token from the request cookie.
 * Falls back to null if not present.
 */
export function getRefreshTokenFromCookie(request: NextRequest): string | null {
  return request.cookies.get(REFRESH_TOKEN_COOKIE)?.value ?? null;
}
