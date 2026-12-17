import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { createDeal } from '@/services/crm.service';

const dealSchema = z.object({
  title: z.string().min(1).max(180),
  valueCents: z.number().int().min(0),
  companyId: z.string().nullable().optional(),
  contactId: z.string().nullable().optional(),
  pipelineId: z.string().min(1),
  stageId: z.string().min(1),
  expectedCloseDate: z.string().nullable().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const input = dealSchema.parse(await request.json());
    return jsonResponse(await createDeal(session.userId, input), 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
