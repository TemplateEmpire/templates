import { describe, it, expect, afterEach } from 'vitest';
import { proxy, config } from '@/proxy';
import { NextRequest } from 'next/server';

function createRequest(url = 'http://localhost:3000/api/test', options?: RequestInit) {
  return new NextRequest(new Request(url, options));
}

// Helper: create a request with a Bearer token (token validity is irrelevant at proxy level)
function createAuthRequest(url = 'http://localhost:3000/api/test', options?: RequestInit) {
  const headers = new Headers(options?.headers);
  headers.set('Authorization', 'Bearer test-token');
  return new NextRequest(new Request(url, { ...options, headers }));
}

describe('proxy', () => {
  afterEach(() => {
    delete process.env.CORS_ORIGINS;
  });

  // ─── Auth guard ─────────────────────────────────────
  // x-middleware-* headers would make Next.js skip the reply and run the route.
  it('sends its own replies without the headers that let a request through', () => {
    const blocked = proxy(createRequest('http://localhost:3000/api/users/me'));
    const preflight = proxy(createRequest('http://localhost:3000/api/users/me', { method: 'OPTIONS' }));
    for (const response of [blocked, preflight]) {
      expect([...response.headers.keys()].filter((name) => name.startsWith('x-middleware-'))).toEqual([]);
    }
    expect(blocked.headers.get('Content-Security-Policy')).toBeTruthy();
  });

  it('sends CSRF and content-type refusals without those headers too', () => {
    const origin = 'http://localhost:3000';
    const forged = proxy(createRequest(`${origin}/api/auth/login`, { method: 'POST', headers: { origin: 'https://evil.example' } }));
    const form = proxy(createRequest(`${origin}/api/auth/login`, { method: 'POST', headers: { origin, 'content-type': 'text/plain' } }));
    expect([forged.status, form.status]).toEqual([403, 415]);
    for (const response of [forged, form]) expect(response.headers.has('x-middleware-next')).toBe(false);
  });

  it('returns 401 for protected API routes without Bearer token', async () => {
    const response = proxy(createRequest('http://localhost:3000/api/users/me'));
    expect(response.status).toBe(401);
    expect(response.headers.get('X-Correlation-Id')).toBeTruthy();
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(response.headers.get('X-Frame-Options')).toBe('DENY');
    expect(response.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(response.headers.get('Content-Security-Policy')).toContain("default-src 'self'");
  });

  it('allows protected API routes with Bearer token', async () => {
    const response = proxy(createAuthRequest('http://localhost:3000/api/users/me'));
    expect(response.status).toBe(200);
  });

  it('allows public auth routes without Bearer token', async () => {
    const response = proxy(createRequest('http://localhost:3000/api/auth/login'));
    expect(response.status).toBe(200);
  });

  it('does not special-case unshipped /api/v1 compatibility routes', async () => {
    const response = proxy(createRequest('http://localhost:3000/api/v1/auth/login'));
    expect(response.status).toBe(401);
  });

  it('allows public docs route without Bearer token', async () => {
    const response = proxy(createRequest('http://localhost:3000/api/docs'));
    expect(response.status).toBe(200);
  });

  it('allows CSP report route without Bearer token', async () => {
    const response = proxy(createRequest('http://localhost:3000/api/csp-report'));
    expect(response.status).toBe(200);
  });

  it('allows analytics tracking route without Bearer token', async () => {
    const response = proxy(createRequest('http://localhost:3000/api/analytics/track'));
    expect(response.status).toBe(200);
  });

  it('allows non-API routes without Bearer token', async () => {
    const response = proxy(createRequest('http://localhost:3000/dashboard'));
    expect(response.status).toBe(200);
  });

  it('mirrors Do Not Track into the server consent cookie', async () => {
    const response = proxy(
      createRequest('http://localhost:3000/', {
        headers: { DNT: '1' },
      }),
    );
    expect(response.headers.get('set-cookie')).toContain('consent=');
    const decodedCookie = decodeURIComponent(
      decodeURIComponent(response.headers.get('set-cookie') ?? ''),
    );
    expect(decodedCookie).toContain('"source":"gpc"');
  });

  // ─── Security headers ──────────────────────────────
  it('adds security headers', async () => {
    const response = proxy(createAuthRequest());
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(response.headers.get('X-Frame-Options')).toBe('DENY');
    expect(response.headers.get('Cross-Origin-Opener-Policy')).toBe('same-origin');
    expect(response.headers.get('Cross-Origin-Resource-Policy')).toBe('same-site');
    // HSTS is only set in production — verify it's absent in test env
    expect(response.headers.get('Strict-Transport-Security')).toBeNull();
    expect(response.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    const csp = response.headers.get('Content-Security-Policy');
    expect(csp).toBeDefined();
    const scriptDirective = csp
      ?.split(';')
      .map((s) => s.trim())
      .find((s) => s.startsWith('script-src'));
    expect(scriptDirective).toContain("script-src 'self'");
    expect(scriptDirective).toMatch(/'nonce-[^']+'/);
    expect(scriptDirective).not.toContain("'unsafe-inline'");
    expect(csp).toContain('report-to csp-endpoint');
    expect(csp).toContain('report-uri /api/csp-report');
    expect(response.headers.get('Reporting-Endpoints')).toContain('/api/csp-report');
  });

  // ─── Correlation ID ─────────────────────────────────
  it('generates correlation ID when none provided', async () => {
    const response = proxy(createAuthRequest());
    const correlationId = response.headers.get('X-Correlation-Id');
    expect(correlationId).toBeDefined();
    expect(correlationId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
  });

  it('preserves valid incoming correlation ID', async () => {
    const existingId = '550e8400-e29b-41d4-a716-446655440000';
    const request = createAuthRequest('http://localhost:3000/api/test', {
      headers: { 'X-Correlation-Id': existingId },
    });
    const response = proxy(request);
    expect(response.headers.get('X-Correlation-Id')).toBe(existingId);
  });

  it('replaces invalid correlation ID', async () => {
    const request = createAuthRequest('http://localhost:3000/api/test', {
      headers: { 'X-Correlation-Id': 'not-valid' },
    });
    const response = proxy(request);
    const id = response.headers.get('X-Correlation-Id');
    expect(id).not.toBe('not-valid');
    expect(id).toMatch(/^[0-9a-f]{8}-/i);
  });

  // ─── CORS ───────────────────────────────────────────
  it('sets CORS headers for allowed origins', async () => {
    process.env.CORS_ORIGINS = 'http://localhost:3000';
    const request = createAuthRequest('http://localhost:3000/api/test', {
      headers: { Origin: 'http://localhost:3000' },
    });
    const response = proxy(request);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:3000');
  });

  it('does not set CORS for disallowed origins', async () => {
    process.env.CORS_ORIGINS = 'http://localhost:3000';
    const request = createAuthRequest('http://localhost:3000/api/test', {
      headers: { Origin: 'http://evil.com' },
    });
    const response = proxy(request);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });

  it('denies CORS in production when CORS_ORIGINS is not set', async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'production';
    delete process.env.CORS_ORIGINS;
    const request = createAuthRequest('http://localhost:3000/api/test', {
      headers: { Origin: 'http://localhost:3000' },
    });
    const response = proxy(request);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull();
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
  });

  it('handles OPTIONS preflight with 204', async () => {
    process.env.CORS_ORIGINS = 'http://localhost:3000';
    // Preflight for a public route (no auth needed)
    const request = createRequest('http://localhost:3000/api/auth/login', {
      method: 'OPTIONS',
      headers: { Origin: 'http://localhost:3000' },
    });
    const response = proxy(request);
    expect(response.status).toBe(204);
  });

  it('rejects unsafe cookie-backed auth requests without Origin or Referer', async () => {
    const request = createRequest('http://localhost:3000/api/auth/refresh', {
      method: 'POST',
    });
    const response = proxy(request);
    expect(response.status).toBe(403);
  });

  it('rejects magic-link verification writes without Origin or Referer', async () => {
    const request = createRequest('http://localhost:3000/api/auth/magic-link/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const response = proxy(request);
    expect(response.status).toBe(403);
  });

  it('rejects unsafe auth writes from disallowed origins', async () => {
    process.env.CORS_ORIGINS = 'http://localhost:3000';
    const request = createRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://evil.example' },
    });
    const response = proxy(request);
    expect(response.status).toBe(403);
  });

  it('allows unsafe auth writes from allowed origins', async () => {
    process.env.CORS_ORIGINS = 'http://localhost:3000';
    const request = createRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:3000' },
    });
    const response = proxy(request);
    expect(response.status).toBe(200);
  });

  it('does not require CSRF origin headers for bearer-only API writes', async () => {
    const response = proxy(
      createAuthRequest('http://localhost:3000/api/users/me', { method: 'PATCH' }),
    );
    expect(response.status).toBe(200);
  });

  it('allows OPTIONS preflight for protected API routes without Bearer token', async () => {
    process.env.CORS_ORIGINS = 'http://localhost:3000';
    const request = createRequest('http://localhost:3000/api/users/me', {
      method: 'OPTIONS',
      headers: { Origin: 'http://localhost:3000' },
    });
    const response = proxy(request);
    expect(response.status).toBe(204);
  });

  it('has matcher that excludes static assets', async () => {
    expect(config.matcher).toBeDefined();
    expect(config.matcher[0]).toContain('_next/static');
  });
});
