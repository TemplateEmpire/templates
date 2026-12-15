import { AppError } from '@/lib/errors';

const MULTIPART_CONTENT_TYPE_RE = /^multipart\/form-data\s*;\s*boundary=.+/i;

function throwLengthRequired(): never {
  throw new AppError(
    'LENGTH_REQUIRED',
    'Multipart uploads require a valid Content-Length header.',
    411,
  );
}

export function assertMultipartContentType(headers: Headers): void {
  const contentType = headers.get('content-type')?.trim() ?? '';
  if (!MULTIPART_CONTENT_TYPE_RE.test(contentType)) {
    throw new AppError(
      'UNSUPPORTED_MEDIA_TYPE',
      'Multipart uploads require multipart/form-data with a boundary.',
      415,
    );
  }
}

/**
 * Multipart uploads are buffered by Next's request.formData(). When the client
 * supplies Content-Length, validate it before that buffer step so oversized
 * requests fail early. Lengthless multipart bodies are rejected because
 * request.formData() buffers before file validation can enforce caps.
 */
export function assertMultipartContentLength(headers: Headers, maxBodyBytes: number): void {
  const raw = headers.get('content-length')?.trim();

  if (!raw) {
    throwLengthRequired();
  }

  if (!/^\d+$/.test(raw)) {
    throwLengthRequired();
  }

  const declared = Number(raw);
  if (!Number.isSafeInteger(declared) || declared <= 0) {
    throwLengthRequired();
  }

  if (declared > maxBodyBytes) {
    throw new AppError(
      'PAYLOAD_TOO_LARGE',
      `Upload exceeds maximum body size of ${maxBodyBytes} bytes`,
      413,
    );
  }
}
