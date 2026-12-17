import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { respondToReview } from '@/services/marketplace.service';

const responseSchema = z.object({
  sellerResponse: z.string().min(2).max(1200),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:reviews:respond');
    if (limited) return limited;

    const session = await requireSession(request);
    const { id } = await params;
    validateUUID(id, 'id');
    const input = responseSchema.parse(await request.json());
    const review = await respondToReview(session.userId, id, input);
    return jsonResponse({ review });
  } catch (error) {
    return handleApiError(error, request);
  }
}
