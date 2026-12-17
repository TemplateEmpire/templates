import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { createPromptTemplate, listPromptTemplates } from '@/services/ai.service';

const promptSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(500),
  prompt: z.string().min(1).max(8000),
  category: z.string().min(1).max(60),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    return jsonResponse(await listPromptTemplates(session.userId));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const input = promptSchema.parse(await request.json());
    return jsonResponse(await createPromptTemplate(session.userId, input), 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
