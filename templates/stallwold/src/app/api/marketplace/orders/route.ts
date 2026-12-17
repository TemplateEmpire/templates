import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getSession, requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { SITE_CONFIG } from '@/lib/site-config';
import { createOrder, listOrders } from '@/services/marketplace.service';

const orderSchema = z.object({
  buyerEmail: z.string().email(),
  buyerName: z.string().max(120).optional(),
  shippingCity: z.string().max(120).optional(),
  items: z.array(z.object({
    productId: z.string().uuid(),
    quantity: z.number().int().min(1).max(99),
  })).min(1),
});

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:orders');
    if (limited) return limited;

    const session = await requireSession(request);
    const orders = await listOrders(session.userId);
    return jsonResponse({ orders });
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:orders:create');
    if (limited) return limited;

    const session = SITE_CONFIG.commerce.requireAccount
      ? await requireSession(request)
      : await getSession(request);
    const input = orderSchema.parse(await request.json());
    const order = await createOrder(session?.userId ?? null, input);
    return jsonResponse({ order }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
