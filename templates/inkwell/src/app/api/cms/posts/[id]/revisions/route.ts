import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { getPostRevisions } from '@/services/cms.service';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await requireAdmin(request);
    const { id } = await context.params;
    validateUUID(id);
    return jsonResponse({ items: await getPostRevisions(id) });
  } catch (error) {
    return handleApiError(error, request);
  }
}
