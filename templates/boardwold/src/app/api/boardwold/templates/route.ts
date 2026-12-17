import { NextRequest } from 'next/server';

import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { createBoardFromTemplate, listBoardTemplates } from '@/services/boardwold.service';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'boardwold:templates');
    if (limited) return limited;
    await requireSession(request);
    return jsonResponse({ templates: listBoardTemplates() });
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'boardwold:templates:create');
    if (limited) return limited;
    const session = await requireSession(request);
    const result = await createBoardFromTemplate(session.userId, await request.json());
    return jsonResponse(result, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
