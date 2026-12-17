import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { deleteConversation, getConversation, updateConversation } from '@/services/ai.service';

const updateConversationSchema = z.object({
  title: z.string().min(1).max(140).optional(),
  provider: z.enum(['demo', 'openai', 'anthropic']).optional(),
  model: z.string().min(1).max(80).optional(),
  systemPrompt: z.string().min(1).max(4000).optional(),
  maxTokens: z.number().int().min(1000).max(16000).optional(),
  pinned: z.boolean().optional(),
});

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id } = await params;
    return jsonResponse(await getConversation(session.userId, id));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id } = await params;
    const input = updateConversationSchema.parse(await request.json());
    return jsonResponse(await updateConversation(session.userId, id, input));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id } = await params;
    await deleteConversation(session.userId, id);
    return jsonResponse({ deleted: true });
  } catch (error) {
    return handleApiError(error, request);
  }
}
