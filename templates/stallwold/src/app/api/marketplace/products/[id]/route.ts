import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { updateProduct } from '@/services/marketplace.service';

const productPatchSchema = z.object({
  title: z.string().min(2).max(160).optional(),
  description: z.string().max(2000).optional(),
  priceCents: z.number().int().min(0).optional(),
  categoryId: z.string().uuid().nullable().optional(),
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

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:products:update');
    if (limited) return limited;

    const session = await requireSession(request);
    const { id } = await params;
    validateUUID(id, 'id');
    const input = productPatchSchema.parse(await request.json());
    const product = await updateProduct(session.userId, id, input);
    return jsonResponse({ product });
  } catch (error) {
    return handleApiError(error, request);
  }
}
