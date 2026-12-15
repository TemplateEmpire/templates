// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';

// Mock site-config BEFORE the route imports it. This simulates a downstream
// template (e.g. the full-stack templates Nexus) that flips `allowOAuth` to false. The route guard
// must call `notFound()` and surface as a 404, regardless of whether the OAuth
// env vars are present.
vi.mock('@/lib/site-config', () => ({
  SITE_CONFIG: {
    auth: {
      allowSelfRegistration: true,
      allowOAuth: false,
      allowMagicLink: true,
      allowEmailVerification: true,
    },
    commerce: { enabled: true },
  },
}));

/**
 * Identify a Next.js notFound() throw. The exact shape varies between Next
 * versions: in 14+ it's an Error with `digest` starting with `NEXT_HTTP_ERROR_FALLBACK;404`
 * or `NEXT_NOT_FOUND`; in older versions it's `NEXT_NOT_FOUND` literally.
 * We accept any digest that mentions 404 or NOT_FOUND.
 */
function isNotFoundError(err: unknown): boolean {
  if (!err) return false;
  const e = err as { digest?: unknown; message?: unknown };
  if (typeof e.digest === 'string') {
    return /NOT_FOUND|404/i.test(e.digest);
  }
  if (typeof e.message === 'string') {
    return /NOT_FOUND|404/i.test(e.message);
  }
  return false;
}

describe('OAuth route guard: flag disabled', () => {
  it('Google OAuth start route returns 404 when allowOAuth is false', async () => {
    const { GET } = await import('@/app/api/auth/oauth/google/route');
    const req = new Request('http://localhost/api/auth/oauth/google');
    let captured: unknown;
    try {
      const res = await GET(req as unknown as import('next/server').NextRequest);
      expect(res.status).toBe(404);
      return;
    } catch (err) {
      captured = err;
    }
    expect(isNotFoundError(captured)).toBe(true);
  });

  it('GitHub OAuth start route returns 404 when allowOAuth is false', async () => {
    const { GET } = await import('@/app/api/auth/oauth/github/route');
    const req = new Request('http://localhost/api/auth/oauth/github');
    let captured: unknown;
    try {
      const res = await GET(req as unknown as import('next/server').NextRequest);
      expect(res.status).toBe(404);
      return;
    } catch (err) {
      captured = err;
    }
    expect(isNotFoundError(captured)).toBe(true);
  });
});
