import { NextRequest } from 'next/server';
import { z } from 'zod';

import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { importContactsFromCsv, previewContactImport } from '@/services/crm-import.service';

const importSchema = z.object({
  csv: z.string().min(1).max(500_000),
  dryRun: z.boolean().default(true),
  mapping: z.object({
    company: z.string().optional(),
    email: z.string().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    notes: z.string().optional(),
    phone: z.string().optional(),
    role: z.string().optional(),
    tags: z.string().optional(),
  }).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const input = importSchema.parse(await request.json());
    if (input.dryRun) return jsonResponse(await previewContactImport(input));
    return jsonResponse(await importContactsFromCsv(session.userId, input), 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
