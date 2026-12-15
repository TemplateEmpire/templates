import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID, readJsonBody } from '@/lib/api-utils';
import { updateWebhookSchema } from '@/validators/integration.schema';
import { updateWebhook, deleteWebhook } from '@/services/integration.service';
import { logAction } from '@/services/audit.service';
import { getClientIp, rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'webhook:update');
    if (limited) return limited;
    const session = await requireSession(request);
    const { id } = await params;
    validateUUID(id);
    const body = await readJsonBody(request);
    const input = updateWebhookSchema.parse(body);
    const result = await updateWebhook(session.userId, id, input);

    await logAction({
      userId: session.userId,
      action: 'webhook.updated',
      entityType: 'webhook',
      entityId: id,
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'webhook:delete');
    if (limited) return limited;
    const session = await requireSession(request);
    const { id } = await params;
    validateUUID(id);
    await deleteWebhook(session.userId, id);

    await logAction({
      userId: session.userId,
      action: 'webhook.deleted',
      entityType: 'webhook',
      entityId: id,
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error, request);
  }
}
