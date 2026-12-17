import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { createCheckoutOrder } from '@/lib/commerce/service';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.publicCheckout, 'store:checkout');
    if (limited) return limited;

    const body = await request.json();
    return jsonResponse(await createCheckoutOrder(body), 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}

