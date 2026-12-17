/**
 * GET /api/uploads/[id]/download
 *
 * Browser-friendly authenticated download endpoint. It accepts either a bearer
 * access token or the httpOnly refresh cookie, so normal anchors can download
 * files without exposing storage keys or persisting expiring S3 URLs.
 */
import { NextRequest, NextResponse } from 'next/server';
import { getBrowserStreamSession } from '@/lib/auth/get-session';
import { handleApiError, validateUUID } from '@/lib/api-utils';
import { AppError, ForbiddenError, NotFoundError, UnauthorizedError } from '@/lib/errors';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { canOpenTaskAttachment } from '@/services/boardwold.service';
import { getSignedUrlForUploadRecord, getUploadById, getUploadRecordById } from '@/services/uploads.service';
import { getStorageDriver, type StorageProvider } from '@/lib/uploads/storage';
import { SITE_CONFIG } from '@/lib/site-config';
import { contentDispositionAttachment } from '@/lib/http/content-disposition';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.uploadRead, 'uploads:download');
    if (limited) return limited;

    if (!SITE_CONFIG.uploads.enabled) {
      throw new AppError('NOT_FOUND', 'Not found', 404);
    }

    const session = await getBrowserStreamSession(request);
    if (!session) throw new UnauthorizedError();

    const { id } = await context.params;
    validateUUID(id);

    // Your own files, or files attached to a task on a board you can open.
    const record =
      (await getUploadById(id, session.userId)) ??
      ((await canOpenTaskAttachment(session.userId, id)) ? await getUploadRecordById(id) : null);
    if (!record) throw new NotFoundError('Upload', id);

    const provider = record.storageProvider as StorageProvider;
    if (provider !== 'local') {
      const signedUrl = await getSignedUrlForUploadRecord(record, 5 * 60);
      return NextResponse.redirect(signedUrl, {
        headers: {
          'Cache-Control': 'private, max-age=0, no-store',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    const driver = getStorageDriver('local');
    if (!driver.read) throw new ForbiddenError('Local read is not supported on this driver');
    const { buffer } = await driver.read(record.storageKey);

    return new NextResponse(buffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': record.mimeType,
        'Content-Length': String(buffer.length),
        'Content-Disposition': contentDispositionAttachment(record.filename),
        'Cache-Control': 'private, max-age=0, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
