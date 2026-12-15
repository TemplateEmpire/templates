import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { testWebhook } from '@/services/integration.service';
import { RATE_LIMITS, rateLimitUserResponse } from '@/lib/rate-limit';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession(request);
    // Each test fires an outbound HTTP request, so bound it per-user with a
    // tight, dedicated limit rather than the shared general per-IP bucket.
    const limited = await rateLimitUserResponse(
      session.userId,
      RATE_LIMITS.webhookTest,
      'webhook:test',
    );
    if (limited) return limited;
    const { id } = await params;
    validateUUID(id);
    const result = await testWebhook(session.userId, id);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
