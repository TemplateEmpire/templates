import { NextRequest } from 'next/server';

import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { listProjectWorkspace, searchTasks } from '@/services/boardwold.service';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'boardwold:workspace');
    if (limited) return limited;
    const session = await requireSession(request);
    const search = request.nextUrl.searchParams.get('q');
    if (search) {
      return jsonResponse({ results: await searchTasks(session.userId, search) });
    }
    return jsonResponse(await listProjectWorkspace(session.userId));
  } catch (error) {
    return handleApiError(error, request);
  }
}
