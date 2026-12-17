import { NextRequest } from 'next/server';

import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getProviderHealth } from '@/services/ai.service';

export async function GET(request: NextRequest) {
  try {
    await requireSession(request);
    return jsonResponse({ providers: getProviderHealth() });
  } catch (error) {
    return handleApiError(error, request);
  }
}
