/**
 * SSE demo endpoint — streams whatever is published to the bus channel
 * `demo`. This is the integration-test target for the event-bus primitive
 * and a working example developers can adapt for their own SSE routes.
 *
 * Edge runtime caveat: SSE requires Node.js because we hold an open
 * `ReadableStream` for the duration of the connection. Edge runtime's
 * streaming model has different lifetime semantics; we pin nodejs explicitly.
 *
 * Auth: gated on `SITE_CONFIG.events.requireAuth` (default `true`). When
 * disabled, the route is publicly streamable — only flip this off for
 * non-sensitive demo data.
 */

import { NextRequest } from 'next/server';
import { createSSEResponse } from '@/lib/events/sse';
import { SITE_CONFIG } from '@/lib/site-config';
import { getBrowserStreamSession } from '@/lib/auth/get-session';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'events:demo');
  if (limited) return limited;

  return createSSEResponse({
    channel: 'demo',
    signal: request.signal,
    authorize: async () => {
      // Cast through `boolean` so per-template overrides that flip
      // `requireAuth` to `false` short-circuit the session check at runtime.
      // Downstream templates may widen the config type when overriding.
      const requireAuth: boolean = SITE_CONFIG.events.requireAuth;
      if (!requireAuth) return true;
      const session = await getBrowserStreamSession(request);
      return session !== null;
    },
  });
}
