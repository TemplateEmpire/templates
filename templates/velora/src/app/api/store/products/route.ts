import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { listProducts, type ProductSort } from '@/lib/commerce/service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    return jsonResponse({
      products: await listProducts({
        category: searchParams.get('category') ?? undefined,
        query: searchParams.get('q') ?? undefined,
        badge: searchParams.get('badge') ?? undefined,
        sort: (searchParams.get('sort') as ProductSort | null) ?? 'newest',
      }),
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}

