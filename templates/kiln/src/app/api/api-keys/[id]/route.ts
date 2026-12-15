import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, validateUUID } from '@/lib/api-utils';
import { revokeApiKey } from '@/services/integration.service';
import { logAction } from '@/services/audit.service';
import { getClientIp, rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { deliverUserWebhookEvent } from '@/services/user-webhook-delivery.service';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'api-keys:revoke');
    if (limited) return limited;
    const session = await requireSession(request);
    const { id } = await params;
    validateUUID(id);
    await revokeApiKey(session.userId, id);

    await logAction({
      userId: session.userId,
      action: 'api_key.revoked',
      entityType: 'api_key',
      entityId: id,
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    await deliverUserWebhookEvent(session.userId, 'api_key.revoked', {
      apiKeyId: id,
      revokedAt: new Date().toISOString(),
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error, request);
  }
}
