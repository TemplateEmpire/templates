// @vitest-environment node
import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('@/lib/logger', () => ({
  logger: {
    error: vi.fn(),
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
  },
}));

vi.mock('@/lib/rate-limit', () => ({
  RATE_LIMITS: { general: { windowMs: 60_000, max: 100 } },
  rateLimitResponse: vi.fn(async () => null),
}));

vi.mock('@/lib/auth/get-session', () => ({
  getBrowserStreamSession: vi.fn(async () => null),
}));

async function callRoute(entityType: string, entityId: string): Promise<Response> {
  const { GET } = await import('@/app/api/activities/[entityType]/[entityId]/stream/route');
  const ac = new AbortController();
  const req = new Request(`http://localhost/api/activities/${entityType}/${entityId}/stream`) as Request & {
    signal: AbortSignal;
  };
  Object.defineProperty(req, 'signal', { value: ac.signal });

  const res = await GET(req as unknown as import('next/server').NextRequest, {
    params: Promise.resolve({ entityType, entityId }),
  });
  (res as unknown as { __abort: () => void }).__abort = () => ac.abort();
  return res;
}

describe('GET /api/activities/[entityType]/[entityId]/stream', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 401 when no browser session is present', async () => {
    const { getBrowserStreamSession } = await import('@/lib/auth/get-session');
    vi.mocked(getBrowserStreamSession).mockResolvedValue(null);

    const res = await callRoute('user', 'u1');

    expect(res.status).toBe(401);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns 403 when a user subscribes to another entity stream', async () => {
    const { getBrowserStreamSession } = await import('@/lib/auth/get-session');
    vi.mocked(getBrowserStreamSession).mockResolvedValue({
      userId: 'u1',
      role: 'user',
    } as unknown as Awaited<ReturnType<typeof getBrowserStreamSession>>);

    const res = await callRoute('project', 'p1');

    expect(res.status).toBe(403);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe('FORBIDDEN');
  });

  it('streams a user-owned timeline', async () => {
    const { getBrowserStreamSession } = await import('@/lib/auth/get-session');
    vi.mocked(getBrowserStreamSession).mockResolvedValue({
      userId: 'u1',
      role: 'user',
    } as unknown as Awaited<ReturnType<typeof getBrowserStreamSession>>);

    const res = await callRoute('user', 'u1');

    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('text/event-stream');
    (res as unknown as { __abort: () => void }).__abort();
    await res.body?.cancel().catch(() => {});
  });
});
