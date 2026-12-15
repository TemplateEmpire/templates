import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { listCommentsForModeration } from '@/services/cms.service';
import { listCommentsSchema } from '@/validators/cms.schema';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const query = listCommentsSchema.parse(params);
    return jsonResponse(await listCommentsForModeration(query));
  } catch (error) {
    return handleApiError(error, request);
  }
}
