import { NextRequest, NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { storeProductImages, storeProducts, uploads } from '@/lib/db/schema';
import { AppError, NotFoundError } from '@/lib/errors';
import { assertSafeStorageKey, getStorageDriver } from '@/lib/uploads/storage';
import { getSignedUrlForUploadRecord } from '@/services/uploads.service';
import { handleApiError } from '@/lib/api-utils';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

function mimeFromPath(value: string): string {
  const lower = value.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

function storageKeyFromLocalUploadUrl(url: string): string | null {
  const prefix = '/api/uploads/file/';
  if (!url.startsWith(prefix)) return null;
  const key = decodeURIComponent(url.slice(prefix.length));
  assertSafeStorageKey(key);
  return key;
}

function fallbackSvg(productName: string): NextResponse {
  const label = productName.replace(/[<>&]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" role="img" aria-label="${label}">
<defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f5f0ff"/><stop offset="1" stop-color="#fff7ed"/></linearGradient></defs>
<rect width="1200" height="800" fill="url(#g)"/><circle cx="900" cy="180" r="180" fill="#ffffff" opacity=".4"/>
<text x="80" y="690" fill="#2a1738" font-family="Arial, sans-serif" font-size="64" font-weight="700">${label}</text>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.productImage, 'store:product-image');
    if (limited) return limited;

    const { slug } = await context.params;
    const [product] = await db
      .select({
        id: storeProducts.id,
        name: storeProducts.name,
      })
      .from(storeProducts)
      .where(and(eq(storeProducts.slug, slug), eq(storeProducts.status, 'active')))
      .limit(1);

    if (!product) throw new NotFoundError('Product', slug);

    const [image] = await db
      .select({
        url: storeProductImages.url,
        uploadId: storeProductImages.uploadId,
      })
      .from(storeProductImages)
      .where(eq(storeProductImages.productId, product.id))
      .orderBy(storeProductImages.sortOrder)
      .limit(1);

    if (!image) return fallbackSvg(product.name);

    if (image.uploadId) {
      const [upload] = await db.select().from(uploads).where(eq(uploads.id, image.uploadId)).limit(1);
      if (!upload) return fallbackSvg(product.name);

      if (upload.storageProvider !== 'local') {
        const signedUrl = await getSignedUrlForUploadRecord(upload, 5 * 60);
        return NextResponse.redirect(signedUrl, {
          headers: {
            'Cache-Control': 'public, max-age=60',
            'X-Content-Type-Options': 'nosniff',
          },
        });
      }

      const driver = getStorageDriver('local');
      if (!driver.read) throw new AppError('STORAGE_UNAVAILABLE', 'Local storage read is unavailable', 500);
      const { buffer } = await driver.read(upload.storageKey);
      return new NextResponse(buffer as unknown as BodyInit, {
        headers: {
          'Content-Type': upload.mimeType,
          'Content-Length': String(buffer.length),
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    const storageKey = storageKeyFromLocalUploadUrl(image.url);
    if (storageKey) {
      const driver = getStorageDriver('local');
      if (!driver.read) return fallbackSvg(product.name);
      const { buffer } = await driver.read(storageKey);
      return new NextResponse(buffer as unknown as BodyInit, {
        headers: {
          'Content-Type': mimeFromPath(storageKey),
          'Content-Length': String(buffer.length),
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    if (image.url.startsWith('/products/')) {
      return NextResponse.redirect(new URL(image.url, request.url));
    }

    if (image.url.startsWith('https://')) {
      return NextResponse.redirect(image.url);
    }

    return fallbackSvg(product.name);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      const { slug } = await context.params;
      return fallbackSvg(slug);
    }
    return handleApiError(error, request);
  }
}
