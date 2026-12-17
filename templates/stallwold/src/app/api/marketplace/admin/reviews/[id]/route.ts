import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { moderateReview } from '@/services/marketplace.service';

const moderationSchema = z.object({
  status: z.enum(['pending', 'published', 'rejected']),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:admin:review-moderation');
    if (limited) return limited;

    await requireAdmin(request);
    const { id } = await params;
    validateUUID(id, 'id');
    const input = moderationSchema.parse(await request.json());
    const review = await moderateReview(id, input.status);
    return jsonResponse({ review });
  } catch (error) {
    return handleApiError(error, request);
  }
}
