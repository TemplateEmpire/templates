import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { testWebhook } from '@/services/integration.service';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'webhook:test');
    if (limited) return limited;
    const session = await requireSession(request);
    const { id } = await params;
    validateUUID(id);
    const result = await testWebhook(session.userId, id);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
