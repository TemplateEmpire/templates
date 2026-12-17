/**
 * GET /api/uploads/[id]    — return a fresh signed URL (or local path) for an
 *                             upload owned by the requesting user.
 * DELETE /api/uploads/[id] — auth + ownership; deletes from storage + DB.
 */
import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { AppError, NotFoundError } from '@/lib/errors';
import { SITE_CONFIG } from '@/lib/site-config';
import { getClientIp, rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import {
  deleteUpload,
  getSignedUrlForUpload,
  getUploadById,
} from '@/services/uploads.service';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'uploads:item');
    if (limited) return limited;

    if (!SITE_CONFIG.uploads.enabled) {
      throw new AppError('NOT_FOUND', 'Not found', 404);
    }

    const session = await requireSession(request);
    const { id } = await context.params;
    validateUUID(id);

    const record = await getUploadById(id, session.userId);
    if (!record) throw new NotFoundError('Upload', id);

    const url = await getSignedUrlForUpload(id, session.userId, 5 * 60);

    return jsonResponse({
      id: record.id,
      url,
      mimeType: record.mimeType,
      size: record.size,
      filename: record.filename,
      createdAt: record.createdAt,
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'uploads:item');
    if (limited) return limited;

    if (!SITE_CONFIG.uploads.enabled) {
      throw new AppError('NOT_FOUND', 'Not found', 404);
    }

    const session = await requireSession(request);
    const { id } = await context.params;
    validateUUID(id);

    await deleteUpload(id, session.userId, {
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse({ deleted: true });
  } catch (error) {
    return handleApiError(error, request);
  }
}
