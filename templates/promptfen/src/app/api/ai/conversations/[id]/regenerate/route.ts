import { NextRequest } from 'next/server';

import { requireVerifiedSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { regenerateAiResponse } from '@/services/ai.service';

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const session = await requireVerifiedSession(request);
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.aiGeneration,
      `ai:regenerate:${session.userId}`,
    );
    if (limited) return limited;

    const { id } = await params;
    return jsonResponse(await regenerateAiResponse(session.userId, id), 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
