import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { createSellerPayoutBatch } from '@/services/marketplace.service';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.marketplacePayment, 'marketplace:seller:payouts');
    if (limited) return limited;

    const session = await requireSession(request);
    const payout = await createSellerPayoutBatch(session.userId);
    return jsonResponse({ payout }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
