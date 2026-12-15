import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, readJsonBody } from '@/lib/api-utils';
import { createWebhookSchema } from '@/validators/integration.schema';
import { createWebhook, listWebhooks, webhookLogMeta } from '@/services/integration.service';
import { logAction } from '@/services/audit.service';
import { rateLimitResponse, getClientIp, RATE_LIMITS } from '@/lib/rate-limit';

const WEBHOOK_CREATE_LIMIT = { limit: 10, windowMs: 60 * 60 * 1000 }; // 10 per hour

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'webhooks:list');
    if (limited) return limited;
    const session = await requireSession(request);
    return jsonResponse(await listWebhooks(session.userId));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);

    const rateLimited = await rateLimitResponse(request, WEBHOOK_CREATE_LIMIT, 'webhook-create');
    if (rateLimited) return rateLimited;

    const body = await readJsonBody(request);
    const input = createWebhookSchema.parse(body);
    const result = await createWebhook(session.userId, input.url, input.events);

    await logAction({
      userId: session.userId,
      action: 'webhook.created',
      entityType: 'webhook',
      entityId: result.id,
      details: { ...webhookLogMeta(input.url), events: input.events },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse(result, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
