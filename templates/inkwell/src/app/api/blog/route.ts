import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { listPublishedPosts } from '@/services/cms.service';
import { listPostsSchema } from '@/validators/cms.schema';

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const query = listPostsSchema.pick({ limit: true, offset: true }).parse(params);
    return jsonResponse(await listPublishedPosts(query));
  } catch (error) {
    return handleApiError(error, request);
  }
}
