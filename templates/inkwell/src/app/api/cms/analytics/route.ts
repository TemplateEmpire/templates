import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getContentAnalytics } from '@/services/cms.service';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    return jsonResponse(await getContentAnalytics({ limit: 10 }));
  } catch (error) {
    return handleApiError(error, request);
  }
}
