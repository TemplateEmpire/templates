import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getCrmDashboard } from '@/services/crm.service';

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    return jsonResponse(await getCrmDashboard(session.userId));
  } catch (error) {
    return handleApiError(error, request);
  }
}
