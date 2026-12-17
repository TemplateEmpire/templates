import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { updatePipelineStages } from '@/services/crm.service';

const stageSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1).max(120),
  position: z.number().int().min(1),
  probability: z.number().int().min(0).max(100),
});

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id } = await params;
    const stages = z.array(stageSchema).min(1).parse(await request.json());
    return jsonResponse(await updatePipelineStages(session.userId, id, stages));
  } catch (error) {
    return handleApiError(error, request);
  }
}
