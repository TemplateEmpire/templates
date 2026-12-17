import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import type { MarketplaceStorefrontFilters } from '@/services/marketplace.service';
import { listStorefront } from '@/services/marketplace.service';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:storefront');
    if (limited) return limited;

    const filters: MarketplaceStorefrontFilters = {
      query: request.nextUrl.searchParams.get('q') ?? undefined,
      categoryId: request.nextUrl.searchParams.get('categoryId') ?? undefined,
      sellerId: request.nextUrl.searchParams.get('sellerId') ?? undefined,
      minPriceCents: parseCentsParam(request.nextUrl.searchParams.get('minPrice')),
      maxPriceCents: parseCentsParam(request.nextUrl.searchParams.get('maxPrice')),
      sort: parseSort(request.nextUrl.searchParams.get('sort')),
    };
    const data = await listStorefront(filters);
    return jsonResponse(data);
  } catch (error) {
    return handleApiError(error, request);
  }
}

function parseCentsParam(value: string | null): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 100) : undefined;
}

function parseSort(value: string | null): MarketplaceStorefrontFilters['sort'] {
  if (
    value === 'featured' ||
    value === 'newest' ||
    value === 'price_asc' ||
    value === 'price_desc' ||
    value === 'rating' ||
    value === 'popular'
  ) {
    return value;
  }
  return undefined;
}
