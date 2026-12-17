import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { createSellerPayoutOnboarding } from '@/services/marketplace.service';

const onboardingSchema = z.object({
  email: z.string().email().optional(),
  country: z.string().length(2).default('US'),
});

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.marketplacePayment, 'marketplace:seller:payout-onboarding');
    if (limited) return limited;

    const session = await requireSession(request);
    const input = onboardingSchema.parse(await request.json().catch(() => ({})));
    const returnUrl = new URL('/payouts?connect=return', request.url).toString();
    const refreshUrl = new URL('/payouts?connect=refresh', request.url).toString();
    const onboarding = await createSellerPayoutOnboarding(session.userId, {
      ...input,
      returnUrl,
      refreshUrl,
    });

    return jsonResponse({ onboarding }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
