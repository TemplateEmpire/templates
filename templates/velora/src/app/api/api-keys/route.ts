import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { createApiKeySchema } from '@/validators/integration.schema';
import { listApiKeys, createApiKey } from '@/services/integration.service';
import { logAction } from '@/services/audit.service';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';

const API_KEY_CREATE_LIMIT = { limit: 10, windowMs: 60 * 60 * 1000 }; // 10 per hour

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'api-keys:list');
    if (limited) return limited;

    const session = await requireSession(request);
    return jsonResponse(await listApiKeys(session.userId));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);

    const rateLimited = await rateLimitResponse(request, API_KEY_CREATE_LIMIT, 'api-key-create');
    if (rateLimited) return rateLimited;

    const body = await request.json();
    const input = createApiKeySchema.parse(body);
    const result = await createApiKey(session.userId, input.name);

    await logAction({
      userId: session.userId,
      action: 'api_key.created',
      entityType: 'api_key',
      entityId: result.id,
      details: { name: input.name },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse(result, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
