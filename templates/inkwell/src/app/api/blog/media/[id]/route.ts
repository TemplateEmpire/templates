import { NextRequest, NextResponse } from 'next/server';
import { handleApiError, validateUUID } from '@/lib/api-utils';
import { NotFoundError } from '@/lib/errors';
import { getStorageDriver, type StorageProvider } from '@/lib/uploads/storage';
import { getPublicCmsMediaById } from '@/services/cms.service';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    validateUUID(id);

    const media = await getPublicCmsMediaById(id);
    if (!media) throw new NotFoundError('Media item', id);

    const driver = getStorageDriver(media.storageProvider as StorageProvider);
    if (media.storageProvider !== 'local') {
      return NextResponse.redirect(await driver.getSignedUrl(media.storageKey, 5 * 60), 302);
    }
    if (!driver.read) throw new NotFoundError('Media item', id);

    const { buffer } = await driver.read(media.storageKey);
    return new NextResponse(buffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': media.mimeType,
        'Content-Length': String(buffer.length),
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
