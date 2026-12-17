import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { createProduct, exportProductsCsv, listProducts } from '@/services/marketplace.service';

const productSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().max(2000).optional(),
  priceCents: z.number().int().min(0),
  categoryId: z.string().uuid().optional(),
  stockQuantity: z.number().int().min(0).optional(),
  status: z.enum(['draft', 'active', 'paused']).optional(),
  featured: z.boolean().optional(),
  variants: z.array(z.object({
    name: z.string().min(1).max(120),
    sku: z.string().min(2).max(80).optional(),
    priceCents: z.number().int().min(0).nullable().optional(),
    stockQuantity: z.number().int().min(0).optional(),
    active: z.boolean().optional(),
  })).max(20).optional(),
  images: z.array(z.object({
    url: z.string().url().or(z.string().startsWith('/')),
    alt: z.string().min(1).max(180),
    sortOrder: z.number().int().min(0).optional(),
  })).max(12).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:products');
    if (limited) return limited;

    const session = await requireSession(request);
    const format = request.nextUrl.searchParams.get('format');
    if (format === 'csv') {
      const csv = await exportProductsCsv(session.userId);
      return new NextResponse(csv, {
        headers: {
          'content-type': 'text/csv; charset=utf-8',
          'content-disposition': 'attachment; filename="stallwold-products.csv"',
        },
      });
    }

    const products = await listProducts(session.userId);
    return jsonResponse({ products });
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:products:create');
    if (limited) return limited;

    const session = await requireSession(request);
    const input = productSchema.parse(await request.json());
    const product = await createProduct(session.userId, input);
    return jsonResponse({ product }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
