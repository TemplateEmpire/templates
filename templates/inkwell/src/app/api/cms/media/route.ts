import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { createMediaItem, listMediaItems } from '@/services/cms.service';
import { createMediaItemSchema } from '@/validators/cms.schema';

export async function GET(request: NextRequest) {
  try {
    const session = await requireAdmin(request);
    return jsonResponse(await listMediaItems({ userId: session.userId }));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'cms:media:create');
    if (limited) return limited;

    const session = await requireAdmin(request);
    const input = createMediaItemSchema.parse(await request.json());
    const media = await createMediaItem({
      ...input,
      userId: session.userId,
    });
    return jsonResponse(media, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
