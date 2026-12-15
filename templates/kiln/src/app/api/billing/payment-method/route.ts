import { NextRequest } from 'next/server';
import { notFound } from 'next/navigation';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getPaymentMethod } from '@/services/billing.service';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { SITE_CONFIG } from '@/lib/site-config';

export async function GET(request: NextRequest) {
  if (
    !SITE_CONFIG.commerce.enabled ||
    SITE_CONFIG.commerce.mode !== 'subscription'
  ) {
    notFound();
  }
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.billing, 'billing:payment-method');
    if (limited) return limited;
    const session = await requireSession(request);
    const result = await getPaymentMethod(session.userId);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
