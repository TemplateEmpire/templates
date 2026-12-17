import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getDealDetail, updateDeal } from '@/services/crm.service';

const dealSchema = z.object({
  title: z.string().min(1).max(180).optional(),
  valueCents: z.number().int().min(0).optional(),
  companyId: z.string().nullable().optional(),
  contactId: z.string().nullable().optional(),
  pipelineId: z.string().optional(),
  stageId: z.string().optional(),
  expectedCloseDate: z.string().nullable().optional(),
  status: z.enum(['open', 'won', 'lost']).optional(),
  lostReason: z.string().nullable().optional(),
});

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id } = await params;
    return jsonResponse(await getDealDetail(session.userId, id));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id } = await params;
    const input = dealSchema.parse(await request.json());
    return jsonResponse(await updateDeal(session.userId, id, input));
  } catch (error) {
    return handleApiError(error, request);
  }
}
