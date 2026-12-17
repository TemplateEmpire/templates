import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { deletePromptTemplate, updatePromptTemplate } from '@/services/ai.service';

const promptSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  description: z.string().min(1).max(500).optional(),
  prompt: z.string().min(1).max(8000).optional(),
  category: z.string().min(1).max(60).optional(),
});

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id } = await params;
    const input = promptSchema.parse(await request.json());
    return jsonResponse(await updatePromptTemplate(session.userId, id, input));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id } = await params;
    await deletePromptTemplate(session.userId, id);
    return jsonResponse({ deleted: true });
  } catch (error) {
    return handleApiError(error, request);
  }
}
