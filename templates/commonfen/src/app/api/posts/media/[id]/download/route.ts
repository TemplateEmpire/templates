/**
 * GET /api/posts/media/[id]/download
 *
 * Streams uploaded post media only when at least one live post references the
 * upload and that post is visible to the current viewer. This prevents
 * followers-only/private post images from being exposed as public static files.
 */
import { NextRequest, NextResponse } from 'next/server';
import { and, eq, isNull } from 'drizzle-orm';
import { getBrowserStreamSession } from '@/lib/auth/get-session';
import { handleApiError, validateUUID } from '@/lib/api-utils';
import { AppError, ForbiddenError, NotFoundError } from '@/lib/errors';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { SITE_CONFIG } from '@/lib/site-config';
import { getStorageDriver, type StorageProvider } from '@/lib/uploads/storage';
import { assertPostVisible } from '@/services/post.service';
import { buildPostMediaUrl } from '@/services/upload.service';
import { getSignedUrlForUploadRecord, getUploadRecordById } from '@/services/uploads.service';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.uploadRead, 'posts:media');
    if (limited) return limited;

    if (!SITE_CONFIG.uploads.enabled) {
      throw new AppError('NOT_FOUND', 'Not found', 404);
    }

    const { id } = await context.params;
    validateUUID(id);

    const record = await getUploadRecordById(id);
    if (!record) throw new NotFoundError('Upload', id);

    const [post] = await db
      .select({ id: posts.id })
      .from(posts)
      .where(and(eq(posts.imageUrl, buildPostMediaUrl(id)), isNull(posts.deletedAt)))
      .limit(1);
    if (!post) throw new NotFoundError('Post', id);

    const session = await getBrowserStreamSession(request);
    await assertPostVisible(post.id, session?.userId ?? null);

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
        'Cache-Control': 'private, max-age=0, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
