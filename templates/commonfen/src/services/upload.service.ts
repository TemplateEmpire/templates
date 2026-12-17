import path from 'path';
import fs from 'fs/promises';
import { AppError } from '@/lib/errors';
import { validateUpload } from '@/lib/uploads/validation';
import { createUpload } from '@/services/uploads.service';

const POST_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;

const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export interface UploadResult {
  url: string;
  mimeType: string;
  sizeBytes: number;
}

export interface CreatePostImageUploadOpts {
  userId: string;
  buffer: Buffer;
  filename: string;
  claimedMimeType: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export function buildPostMediaUrl(uploadId: string): string {
  return `/api/posts/media/${uploadId}/download`;
}

export async function createPostImageUpload(opts: CreatePostImageUploadOpts): Promise<UploadResult> {
  const validation = validateUpload(opts.buffer, opts.claimedMimeType, {
    maxSizeBytes: MAX_SIZE_BYTES,
    allowedMimeTypes: [...POST_IMAGE_MIME_TYPES],
  });
  if (!validation.ok) {
    throw new AppError(
      'VALIDATION_ERROR',
      validation.error ?? 'Only JPEG, PNG, WebP, and GIF images up to 5 MB are allowed',
      400,
    );
  }

  const record = await createUpload({
    userId: opts.userId,
    buffer: opts.buffer,
    filename: opts.filename,
    claimedMimeType: opts.claimedMimeType,
    ipAddress: opts.ipAddress,
    userAgent: opts.userAgent,
  });

  return {
    url: buildPostMediaUrl(record.id),
    mimeType: record.mimeType,
    sizeBytes: record.size,
  };
}

async function uploadToS3(buffer: Buffer, filename: string, mimeType: string, keyPrefix: string): Promise<string> {
  const bucket = process.env.S3_BUCKET;
  const endpoint = process.env.S3_ENDPOINT;
  const region = process.env.S3_REGION ?? 'us-east-1';
  const accessKey = process.env.S3_ACCESS_KEY_ID;
  const secretKey = process.env.S3_SECRET_ACCESS_KEY;
  const publicBase = process.env.S3_PUBLIC_URL;

  if (!bucket || !endpoint || !accessKey || !secretKey) {
    throw new Error('S3 upload configured but S3_BUCKET, S3_ENDPOINT, S3_ACCESS_KEY_ID, or S3_SECRET_ACCESS_KEY missing');
  }

  const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3').catch(() => {
    throw new Error('Install @aws-sdk/client-s3 to use UPLOAD_PROVIDER=s3');
  });

  const client = new S3Client({
    region,
    endpoint,
    credentials: { accessKeyId: accessKey, secretAccessKey: secretKey },
  });

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: `${keyPrefix}/${filename}`,
      Body: buffer,
      ContentType: mimeType,
    }),
  );

  const base = publicBase ?? `${endpoint}/${bucket}`;
  return `${base}/${keyPrefix}/${filename}`;
}

export async function persistAvatar(buffer: Buffer, filename: string, mimeType: string): Promise<string> {
  const provider = process.env.UPLOAD_PROVIDER ?? 'local';
  if (provider === 's3') {
    return uploadToS3(buffer, filename, mimeType, 'avatars');
  }

  const dir = path.join(process.cwd(), 'public', 'avatars');
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, filename), buffer);
  return `/avatars/${filename}`;
}
