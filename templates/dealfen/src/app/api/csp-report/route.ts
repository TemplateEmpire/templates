import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { logger } from '@/lib/logger';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';

const MAX_REPORT_BYTES = 16 * 1024;

class ReportTooLargeError extends Error {
  constructor() {
    super('CSP report body exceeds the configured byte limit');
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
    return { raw: body };
  }
}

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.cspReport, 'csp-report');
    if (limited) return limited;

    const body = await readReportBody(request);

    logger.info(
      {
        report: parseReport(body),
        ipAddress: getClientIp(request),
        userAgent: request.headers.get('user-agent'),
      },
      'csp: violation report received',
    );

    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof ReportTooLargeError) {
      return jsonResponse({ ok: false, code: 'REPORT_TOO_LARGE' }, 413);
    }
    return handleApiError(error, request);
  }
}
