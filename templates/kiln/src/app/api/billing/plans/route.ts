import { NextRequest } from 'next/server';
import { notFound } from 'next/navigation';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getPlans } from '@/services/billing.service';
import { SITE_CONFIG } from '@/lib/site-config';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  if (
    !SITE_CONFIG.commerce.enabled ||
    SITE_CONFIG.commerce.mode !== 'subscription'
  ) {
    notFound();
  }
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.billing, 'billing:plans');
    if (limited) return limited;

    return jsonResponse(await getPlans());
  } catch (error) {
    return handleApiError(error, request);
  }
}
