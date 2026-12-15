import { NextRequest } from 'next/server';
import { handleApiError } from '@/lib/api-utils';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';

const MAX_REPORT_BYTES = 16 * 1024;

class ReportTooLargeError extends AppError {
  constructor() {
    super('REPORT_TOO_LARGE', 'CSP report body exceeds the configured byte limit', 413);
  }
}

async function readReportBody(request: NextRequest): Promise<string> {
  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > MAX_REPORT_BYTES) {
    throw new ReportTooLargeError();
  }

  if (!request.body) return '';

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytesRead = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    bytesRead += value.byteLength;
    if (bytesRead > MAX_REPORT_BYTES) {
      await reader.cancel();
      throw new ReportTooLargeError();
    }
    chunks.push(value);
  }

  return Buffer.concat(chunks).toString('utf8');
}

function parseReport(body: string): unknown {
  if (!body.trim()) return null;
  try {
    return JSON.parse(body);
  } catch {
    return { malformed: true, byteLength: Buffer.byteLength(body, 'utf8') };
  }
}

function sanitizeReport(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeReport(item));
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, nested]) => [key, sanitizeReportValue(key, nested)]),
    );
  }

  return value;
}

function sanitizeReportValue(key: string, value: unknown): unknown {
  if (typeof value === 'string' && isUrlLikeKey(key)) {
    return stripUrlSensitiveParts(value);
  }
  return sanitizeReport(value);
}

function isUrlLikeKey(key: string): boolean {
  const normalized = key.toLowerCase().replace(/[-_]/g, '');
  return (
    normalized.endsWith('uri') ||
    normalized.endsWith('url') ||
    normalized === 'referrer' ||
    normalized === 'sourcefile'
  );
}

function stripUrlSensitiveParts(value: string): string {
  try {
    const parsed = new URL(value);
    parsed.search = '';
    parsed.hash = '';
    return parsed.toString().replace(/\/$/, parsed.pathname === '/' ? '/' : '');
  } catch {
    return value;
  }
}

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.cspReport, 'csp-report');
    if (limited) return limited;

    const body = await readReportBody(request);

    logger.info(
      {
        report: sanitizeReport(parseReport(body)),
        ipAddress: getClientIp(request),
        userAgent: request.headers.get('user-agent'),
      },
      'csp: violation report received',
    );

    return new Response(null, { status: 204 });
  } catch (error) {
    return handleApiError(error, request);
  }
}
