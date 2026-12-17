import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { listWishlist, setWishlistItem } from '@/lib/commerce/service';

const wishlistSchema = z.object({
  productSlug: z.string().min(1),
  saved: z.boolean(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    return jsonResponse({ products: await listWishlist(session.userId) });
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = wishlistSchema.parse(await request.json());
    return jsonResponse(await setWishlistItem(session.userId, body.productSlug, body.saved));
  } catch (error) {
    return handleApiError(error, request);
  }
}
