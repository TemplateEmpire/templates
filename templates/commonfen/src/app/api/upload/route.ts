import { NextRequest } from 'next/server';
import { requireVerifiedSession } from '@/lib/auth/get-session';
import { createPostImageUpload } from '@/services/upload.service';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getClientIp, rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { ValidationError } from '@/lib/errors';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'upload:image');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);

    const contentType = request.headers.get('content-type') ?? '';
    if (!contentType.includes('multipart/form-data')) {
      throw new ValidationError([{ field: 'file', message: 'Request must be multipart/form-data' }]);
    }

    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      throw new ValidationError([{ field: 'file', message: 'file field is required' }]);
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const result = await createPostImageUpload({
      userId: session.userId,
      buffer,
      filename: file.name,
      claimedMimeType: file.type,
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse({ url: result.url, mimeType: result.mimeType, sizeBytes: result.sizeBytes }, 200);
  } catch (error) {
    return handleApiError(error, request);
  }
}
