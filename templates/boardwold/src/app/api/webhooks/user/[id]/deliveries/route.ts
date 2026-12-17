import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { webhookDeliveriesSchema } from '@/validators/integration.schema';
import { getWebhookDeliveries } from '@/services/integration.service';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'webhook:deliveries');
    if (limited) return limited;
    const session = await requireSession(request);
    const { id } = await params;
    validateUUID(id);
    const query = webhookDeliveriesSchema.parse(
      Object.fromEntries(request.nextUrl.searchParams),
    );
    const result = await getWebhookDeliveries(session.userId, id, query.limit, query.cursor);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
