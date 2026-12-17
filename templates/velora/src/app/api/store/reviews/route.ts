import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { createReview, getReviews } from '@/lib/commerce/service';

export async function GET(request: NextRequest) {
  try {
    const productSlug = request.nextUrl.searchParams.get('product') ?? undefined;
    return jsonResponse({ reviews: await getReviews(productSlug) });
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const review = await createReview(await request.json());
    return jsonResponse({ review, message: 'Review submitted for moderation.' }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}

