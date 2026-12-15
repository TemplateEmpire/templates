/**
 * GET /api/uploads/file/[...key] — local-driver-only file serving.
 *
 * Streams the bytes from ./uploads/<key> on disk after enforcing:
 *   1. SITE_CONFIG.uploads.provider === 'local' (else 404).
 *   2. Authenticated session (uploads aren't public by default).
 *   3. The DB row that owns this storage key belongs to the requesting user.
 *
 * S3 / R2 / Supabase deployments never hit this route — signed URLs go
 * direct to the bucket. Keeping this route auth-protected matters because
 * a public local-serve route would let anyone with the upload id (or even
 * a guessed key) pull the bytes — defeating the per-user ownership model.
 */
import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getBrowserStreamSession } from '@/lib/auth/get-session';
import { handleApiError } from '@/lib/api-utils';
import { AppError, ForbiddenError, NotFoundError, UnauthorizedError } from '@/lib/errors';
import { SITE_CONFIG } from '@/lib/site-config';
import { db } from '@/lib/db';
import { uploads } from '@/lib/db/schema';
import { assertSafeStorageKey, getStorageDriver } from '@/lib/uploads/storage';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { contentDispositionAttachment } from '@/lib/http/content-disposition';

interface RouteContext {
  params: Promise<{ key: string[] }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.uploadRead, 'uploads:file');
    if (limited) return limited;

    if (!SITE_CONFIG.uploads.enabled || SITE_CONFIG.uploads.provider !== 'local') {
      throw new AppError('NOT_FOUND', 'Not found', 404);
    }

    const session = await getBrowserStreamSession(request);
    if (!session) throw new UnauthorizedError();
    const { key: keyParts } = await context.params;
    const storageKey = (keyParts ?? []).join('/');
    assertSafeStorageKey(storageKey);

    // Look up the row that owns this key. Ownership is the gate — without
    // it any signed-in user could read any other user's local files.
    const [row] = await db
      .select({
        userId: uploads.userId,
        filename: uploads.filename,
        mimeType: uploads.mimeType,
        size: uploads.size,
      })
      .from(uploads)
      .where(eq(uploads.storageKey, storageKey))
      .limit(1);

    if (!row) throw new NotFoundError('Upload', storageKey);
    if (row.userId !== session.userId) {
      // Treat as 404 not 403 so we don't leak existence to non-owners.
      throw new NotFoundError('Upload', storageKey);
    }

    const driver = getStorageDriver('local');
    if (!driver.read) {
      throw new ForbiddenError('Local read is not supported on this driver');
    }
    const { buffer } = await driver.read(storageKey);

    return new NextResponse(buffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': row.mimeType,
        'Content-Length': String(buffer.length),
        'Content-Disposition': contentDispositionAttachment(row.filename),
        'Cache-Control': 'private, max-age=0, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
