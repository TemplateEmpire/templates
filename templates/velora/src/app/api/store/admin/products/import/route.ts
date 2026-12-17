import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { importProductsCsv } from '@/lib/commerce/service';

const importBodySchema = z.object({
  csv: z.string().min(1),
  dryRun: z.boolean().optional(),
});

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const body = importBodySchema.parse(await request.json());
    return jsonResponse(await importProductsCsv(body.csv, { dryRun: body.dryRun }));
  } catch (error) {
    return handleApiError(error, request);
  }
}
