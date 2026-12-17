import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { listReviewsForModeration } from '@/services/marketplace.service';

const querySchema = z.object({
  status: z.enum(['pending', 'published', 'rejected']).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:admin:reviews');
    if (limited) return limited;

    await requireAdmin(request);
    const { status } = querySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    const reviews = await listReviewsForModeration(status);
    return jsonResponse({ reviews });
  } catch (error) {
    return handleApiError(error, request);
  }
}
