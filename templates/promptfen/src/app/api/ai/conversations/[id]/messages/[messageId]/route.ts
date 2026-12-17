import { NextRequest } from 'next/server';
import { z } from 'zod';

import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { editAiMessage } from '@/services/ai.service';

const editMessageSchema = z.object({
  content: z.string().min(1).max(12000),
});

interface Params {
  params: Promise<{ id: string; messageId: string }>;
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id, messageId } = await params;
    const input = editMessageSchema.parse(await request.json());
    return jsonResponse(await editAiMessage(session.userId, id, messageId, input.content));
  } catch (error) {
    return handleApiError(error, request);
  }
}
