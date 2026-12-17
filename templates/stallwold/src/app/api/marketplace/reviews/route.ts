import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { createReview, listReviews } from '@/services/marketplace.service';

const reviewSchema = z.object({
  productId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(2).max(140),
  body: z.string().max(1000).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:reviews');
    if (limited) return limited;

    const productId = request.nextUrl.searchParams.get('productId') ?? undefined;
    const reviews = await listReviews(productId);
    return jsonResponse({ reviews });
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:reviews:create');
    if (limited) return limited;

    const session = await requireSession(request);
    const input = reviewSchema.parse(await request.json());
    const review = await createReview(session.userId, input);
    return jsonResponse({ review }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
