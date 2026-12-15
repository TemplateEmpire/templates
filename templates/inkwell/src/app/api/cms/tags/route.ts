import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { createTag, listTags } from '@/services/cms.service';
import { createTagSchema } from '@/validators/cms.schema';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    return jsonResponse(await listTags());
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'cms:tag:create');
    if (limited) return limited;

    await requireAdmin(request);
    const input = createTagSchema.parse(await request.json());
    const tag = await createTag(input);
    return jsonResponse(tag, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
