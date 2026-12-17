import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireVerifiedSession } from '@/lib/auth/get-session';
import { reportContent } from '@/services/report.service';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { logAction } from '@/services/audit.service';
import { ValidationError } from '@/lib/errors';

const bodySchema = z.object({
  reason: z.string().min(1).max(500).trim(),
});

/** POST /api/comments/[id]/report — flag a comment for moderation. */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'comment:report');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const { id: commentId } = await context.params;
    validateUUID(commentId, 'comment id');

    const body = await request.json().catch(() => ({}));
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues.map((e) => ({ field: String(e.path[0] ?? 'body'), message: e.message })));
    }

    await reportContent(session.userId, 'comment', commentId, parsed.data.reason);

    await logAction({
      userId: session.userId,
      action: 'comment.report',
      details: { commentId, reason: parsed.data.reason },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse({ reported: true }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
