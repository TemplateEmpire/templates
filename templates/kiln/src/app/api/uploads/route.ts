/**
 * POST /api/uploads — multipart form-data file upload.
 *
 * Auth: required (Bearer JWT or API key).
 * Rate limit: 5 uploads / 60s per client.
 * Hard size cap: SITE_CONFIG.uploads.maxSizeBytes. Requests must declare a
 * Content-Length and are rejected early when the declared length is oversized;
 * the parsed file size is checked again before bytes are buffered.
 *
 * Returns persisted upload metadata + a durable download URL. Callers should
 * persist the upload id or downloadUrl, not provider-specific signed URLs.
 */
import { NextRequest } from 'next/server';
import { requireBearerSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { AppError } from '@/lib/errors';
import { getClientIp, rateLimitResponse } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';
import { createUpload } from '@/services/uploads.service';
import { assertMultipartContentLength, assertMultipartContentType } from '@/lib/uploads/request';

export async function POST(request: NextRequest) {
  try {
    if (!SITE_CONFIG.uploads.enabled) {
      throw new AppError('NOT_FOUND', 'Not found', 404);
    }

    const limited = await rateLimitResponse(
      request,
      { limit: 5, windowMs: 60_000 },
      'uploads:create',
    );
    if (limited) return limited;

    const session = await requireBearerSession(request);

    // Pre-check the declared content-length so we never read a 10GB body
    // into memory. We add a generous 4KB headroom for multipart envelope.
    const maxSize = SITE_CONFIG.uploads.maxSizeBytes;
    assertMultipartContentType(request.headers);
    assertMultipartContentLength(request.headers, maxSize + 4096);

    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      throw new AppError('VALIDATION_ERROR', 'File is required (form field "file")', 400);
    }

    if (file.size > maxSize) {
      throw new AppError(
        'PAYLOAD_TOO_LARGE',
        `Upload exceeds maximum size of ${maxSize} bytes`,
        413,
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = (file.name || 'file').toString();
    const claimedMimeType = (file.type || '').toString();

    const record = await createUpload({
      userId: session.userId,
      buffer,
      filename,
      claimedMimeType,
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    const downloadUrl = `/api/uploads/${record.id}/download`;

    return jsonResponse(
      {
        id: record.id,
        url: downloadUrl,
        downloadUrl,
        mimeType: record.mimeType,
        size: record.size,
        filename: record.filename,
        createdAt: record.createdAt,
      },
      201,
    );
  } catch (error) {
    if (!(error instanceof AppError)) {
      logger.error({ err: error }, 'POST /api/uploads failed');
    }
    return handleApiError(error, request);
  }
}
