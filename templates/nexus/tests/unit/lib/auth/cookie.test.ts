// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';

const originalRefreshExpiry = process.env.JWT_REFRESH_TOKEN_EXPIRY;

async function loadCookieModule() {
  vi.resetModules();
  return import('@/lib/auth/cookie');
}

afterEach(() => {
  process.env.JWT_REFRESH_TOKEN_EXPIRY = originalRefreshExpiry;
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('refresh token cookie helpers', () => {
  it('sets the refresh token cookie with secure attributes in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    process.env.JWT_REFRESH_TOKEN_EXPIRY = '2h';

    const { REFRESH_TOKEN_COOKIE, setRefreshTokenCookie } = await loadCookieModule();
    const response = NextResponse.json({ ok: true });

    setRefreshTokenCookie(response, 'refresh-token-value');

    const header = response.headers.get('set-cookie');
    expect(header).toContain(`${REFRESH_TOKEN_COOKIE}=refresh-token-value`);
    expect(header).toContain('HttpOnly');
    expect(header).toContain('Secure');
    expect(header).toMatch(/SameSite=lax/i);
    expect(header).toContain('Max-Age=7200');
  });

  it('omits the secure flag in development', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    process.env.JWT_REFRESH_TOKEN_EXPIRY = '3d';

    const { setRefreshTokenCookie } = await loadCookieModule();
    const response = NextResponse.json({ ok: true });

    setRefreshTokenCookie(response, 'refresh-token-value');

    const header = response.headers.get('set-cookie');
    expect(header).toContain('Max-Age=259200');
    expect(header).not.toContain('Secure');
  });

  it('falls back to a seven-day max age when the expiry is invalid', async () => {
    process.env.JWT_REFRESH_TOKEN_EXPIRY = 'not-valid';

    const { clearRefreshTokenCookie, setRefreshTokenCookie } = await loadCookieModule();
    const response = NextResponse.json({ ok: true });

    setRefreshTokenCookie(response, 'token');
    const setHeader = response.headers.get('set-cookie');
    expect(setHeader).toContain('Max-Age=604800');

    const clearResponse = NextResponse.json({ ok: true });
    clearRefreshTokenCookie(clearResponse);
    const clearHeader = clearResponse.headers.get('set-cookie');
    expect(clearHeader).toContain('Max-Age=0');
  });

  it('supports minute and second refresh token expiries', async () => {
    process.env.JWT_REFRESH_TOKEN_EXPIRY = '30m';

    const { setRefreshTokenCookie } = await loadCookieModule();
    const minuteResponse = NextResponse.json({ ok: true });
    setRefreshTokenCookie(minuteResponse, 'minute-token');
    expect(minuteResponse.headers.get('set-cookie')).toContain('Max-Age=1800');

    process.env.JWT_REFRESH_TOKEN_EXPIRY = '45s';
    const { setRefreshTokenCookie: setShortLivedCookie } = await loadCookieModule();
    const secondResponse = NextResponse.json({ ok: true });
    setShortLivedCookie(secondResponse, 'second-token');
    expect(secondResponse.headers.get('set-cookie')).toContain('Max-Age=45');
  });

  it('reads the refresh token from request cookies', async () => {
    const { getRefreshTokenFromCookie } = await loadCookieModule();
    const request = new NextRequest('http://localhost:3000/api/auth/refresh', {
      headers: { cookie: 'refreshToken=abc123' },
    });

    expect(getRefreshTokenFromCookie(request)).toBe('abc123');
  });

  it('returns null when the refresh token cookie is missing', async () => {
    const { getRefreshTokenFromCookie } = await loadCookieModule();
    const request = new NextRequest('http://localhost:3000/api/auth/refresh');

    expect(getRefreshTokenFromCookie(request)).toBeNull();
  });
});

