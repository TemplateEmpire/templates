import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { updateMarketplaceCategory } from '@/services/marketplace.service';

const categoryPatchSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  description: z.string().max(1000).nullable().optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:categories:update');
    if (limited) return limited;

    await requireAdmin(request);
    const { id } = await params;
    validateUUID(id, 'id');
    const input = categoryPatchSchema.parse(await request.json());
    const category = await updateMarketplaceCategory(id, input);
    return jsonResponse({ category });
  } catch (error) {
    return handleApiError(error, request);
  }
}
