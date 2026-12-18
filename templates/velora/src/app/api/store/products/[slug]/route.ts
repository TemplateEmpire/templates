import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getProduct, getRelatedProducts, getReviews } from '@/lib/commerce/service';
import { NotFoundError } from '@/lib/errors';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const product = await getProduct(slug);
    if (!product) throw new NotFoundError('Product', slug);
    return jsonResponse({
      product,
      related: await getRelatedProducts(slug),
      reviews: await getReviews(slug),
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}

