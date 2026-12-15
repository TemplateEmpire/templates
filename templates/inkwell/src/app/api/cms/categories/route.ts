import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { createCategory, listCategories } from '@/services/cms.service';
import { createCategorySchema } from '@/validators/cms.schema';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    return jsonResponse(await listCategories());
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'cms:category:create');
    if (limited) return limited;

    await requireAdmin(request);
    const input = createCategorySchema.parse(await request.json());
    const category = await createCategory(input);
    return jsonResponse(category, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
