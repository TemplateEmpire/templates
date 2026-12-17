import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { updateCrmTaskStatus } from '@/services/crm.service';

const taskPatchSchema = z.object({
  status: z.enum(['open', 'done']),
});

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id } = await params;
    const input = taskPatchSchema.parse(await request.json());
    return jsonResponse(await updateCrmTaskStatus(session.userId, id, input.status));
  } catch (error) {
    return handleApiError(error, request);
  }
}
