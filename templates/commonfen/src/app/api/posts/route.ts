import { NextRequest } from 'next/server';
import { requireVerifiedSession } from '@/lib/auth/get-session';
import { createPost } from '@/services/post.service';
import { createPostSchema } from '@/validators/post.schema';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { logAction } from '@/services/audit.service';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'post:create');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const body = await request.json();
    const input = createPostSchema.parse(body);

    const post = await createPost(session.userId, input);

    await logAction({
      userId: session.userId,
      action: 'post.create',
      details: { postId: post.id, visibility: post.visibility },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse(post, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
