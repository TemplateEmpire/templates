import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { updateOrderItemFulfillment } from '@/services/marketplace.service';

const fulfillmentSchema = z.object({
  fulfillmentStatus: z.enum([
    'reserved',
    'queued',
    'processing',
    'packed',
    'shipped',
    'delivered',
    'payment_failed',
    'reservation_expired',
  ]),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:orders:fulfillment');
    if (limited) return limited;

    const session = await requireSession(request);
    const { id } = await params;
    validateUUID(id, 'id');
    const input = fulfillmentSchema.parse(await request.json());
    const item = await updateOrderItemFulfillment(session.userId, id, input.fulfillmentStatus);
    return jsonResponse({ item });
  } catch (error) {
    return handleApiError(error, request);
  }
}
