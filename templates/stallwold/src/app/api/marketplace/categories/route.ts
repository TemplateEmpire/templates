import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { createMarketplaceCategory, listStorefront } from '@/services/marketplace.service';

const categorySchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(1000).nullable().optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:categories');
    if (limited) return limited;

    const storefront = await listStorefront();
    return jsonResponse({ categories: storefront.categories });
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:categories:create');
    if (limited) return limited;

    await requireAdmin(request);
    const input = categorySchema.parse(await request.json());
    const category = await createMarketplaceCategory(input);
    return jsonResponse({ category }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
