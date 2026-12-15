import { NextRequest } from 'next/server';
import { notFound } from 'next/navigation';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, readJsonBody } from '@/lib/api-utils';
import { checkoutSchema } from '@/validators/billing.schema';
import { createCheckoutSession } from '@/services/billing.service';
import { logAction } from '@/services/audit.service';
import { getClientIp, RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { SITE_CONFIG } from '@/lib/site-config';

export async function POST(request: NextRequest) {
  if (!SITE_CONFIG.commerce.enabled) notFound();
  // This inherited endpoint supports authenticated subscription checkout.
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.billing, 'billing:checkout');
    if (limited) return limited;

    const sessionUser = await requireSession(request);

    const body = await readJsonBody(request);
    const input = checkoutSchema.parse(body);

    const result = await createCheckoutSession(sessionUser.userId, input.planId, input.interval);

    await logAction({
      userId: sessionUser.userId,
      action: 'subscription.created',
      entityType: 'subscription',
      details: { planId: input.planId, interval: input.interval },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
