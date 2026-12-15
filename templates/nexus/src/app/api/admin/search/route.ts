/**
 * GET /api/admin/search?q=<query> — Phase 4 B7 (Cmd+K backend).
 *
 * Cross-entity search across users, audit events, settings, and the static
 * admin route registry. Permission gates are per-group inside the service:
 * any authenticated session may call the endpoint, but they only see
 * groups they have permission to read.
 */
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireSession } from '@/lib/auth/get-session';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { searchEverything } from '@/services/global-search.service';

const querySchema = z.object({
  q: z.string().max(100).default(''),
});

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:search',
    );
    if (limited) return limited;

    const session = await requireSession(request);
    const params = querySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );

    const result = await searchEverything({
      query: params.q,
      actorUserId: session.userId,
    });
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
