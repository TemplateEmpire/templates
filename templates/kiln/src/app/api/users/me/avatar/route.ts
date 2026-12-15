import { NextRequest } from 'next/server';
import { and, eq, isNull } from 'drizzle-orm';
import sharp from 'sharp';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { AppError } from '@/lib/errors';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { getClientIp, rateLimitResponse } from '@/lib/rate-limit';
import { createUpload, deleteUpload } from '@/services/uploads.service';
import { assertMultipartContentLength, assertMultipartContentType } from '@/lib/uploads/request';
import { logger } from '@/lib/logger';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const AVATAR_SIZE = 400;

// Magic bytes for allowed image types
const MAGIC_BYTES: Record<string, number[][]> = {
  'image/jpeg': [[0xff, 0xd8, 0xff]],
  'image/png': [[0x89, 0x50, 0x4e, 0x47]],
};

function detectMimeType(buffer: Buffer): string | null {
  // Check standard magic bytes
  for (const [mime, signatures] of Object.entries(MAGIC_BYTES)) {
    for (const sig of signatures) {
      if (sig.every((byte, i) => buffer[i] === byte)) {
        return mime;
      }
    }
  }

  // WebP requires special handling: RIFF header (bytes 0-3) + WEBP marker (bytes 8-11)
  if (
    buffer.length >= 12 &&
    buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 && // RIFF
    buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50    // WEBP
  ) {
    return 'image/webp';
  }

  return null;
}

function avatarUploadIdFromUrl(avatarUrl: string | null): string | null {
  return avatarUrl?.match(/^\/api\/uploads\/([^/]+)\/download$/)?.[1] ?? null;
}

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      { limit: 10, windowMs: 60_000 },
      'avatar:upload',
    );
    if (limited) return limited;

    const session = await requireSession(request);
    assertMultipartContentType(request.headers);
    assertMultipartContentLength(request.headers, MAX_FILE_SIZE + 4096);

    const formData = await request.formData();
    const file = formData.get('avatar');

    if (!file || !(file instanceof File)) {
      throw new AppError('VALIDATION_ERROR', 'Avatar file is required', 400);
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new AppError('VALIDATION_ERROR', 'File size must be under 2MB', 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Validate magic bytes
    const mime = detectMimeType(buffer);
    if (!mime) {
      throw new AppError('VALIDATION_ERROR', 'File must be JPG, PNG, or WebP', 400);
    }

    // Validate image dimensions before processing
    const metadata = await sharp(buffer).metadata();
    if ((metadata.width && metadata.width > 4000) || (metadata.height && metadata.height > 4000)) {
      throw new AppError('VALIDATION_ERROR', 'Image dimensions must be under 4000x4000', 400);
    }

    // Resize to 400x400 square crop
    const processed = await sharp(buffer)
      .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: 'cover', position: 'centre' })
      .jpeg({ quality: 85 })
      .toBuffer();

    const [currentUser] = await db
      .select({ avatarUrl: users.avatarUrl })
      .from(users)
      .where(and(eq(users.id, session.userId), isNull(users.deletedAt)))
      .limit(1);

    if (!currentUser) {
      throw new AppError('NOT_FOUND', 'User not found', 404);
    }

    const ipAddress = getClientIp(request);
    const userAgent = request.headers.get('user-agent');
    const upload = await createUpload({
      userId: session.userId,
      buffer: processed,
      filename: `${session.userId}-avatar.jpg`,
      claimedMimeType: 'image/jpeg',
      ipAddress,
      userAgent,
    });
    const avatarUrl = `/api/uploads/${upload.id}/download`;
    const now = new Date().toISOString();

    const updated = await db.update(users)
      .set({ avatarUrl, updatedAt: now })
      .where(and(eq(users.id, session.userId), isNull(users.deletedAt)))
      .returning({ id: users.id });

    if (updated.length === 0) {
      await deleteUpload(upload.id, session.userId, { ipAddress, userAgent }).catch((err) => {
        logger.warn({ err, uploadId: upload.id }, 'avatar: new upload cleanup failed after profile update miss');
      });
      throw new AppError('NOT_FOUND', 'User not found', 404);
    }

    const previousUploadId = avatarUploadIdFromUrl(currentUser.avatarUrl);
    if (previousUploadId && previousUploadId !== upload.id) {
      await deleteUpload(previousUploadId, session.userId, { ipAddress, userAgent }).catch((err) => {
        logger.warn({ err, uploadId: previousUploadId }, 'avatar: previous upload cleanup failed');
      });
    }

    return jsonResponse({ avatarUrl });
  } catch (error) {
    return handleApiError(error, request);
  }
}
