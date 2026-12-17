import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { importProductsCsv } from '@/services/marketplace.service';

const importSchema = z.object({
  csv: z.string().min(1).max(250_000),
});

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:products:import');
    if (limited) return limited;

    const session = await requireSession(request);
    const input = importSchema.parse(await request.json());
    const result = await importProductsCsv(session.userId, input.csv);
    return jsonResponse({ result }, result.errors.length > 0 ? 207 : 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
