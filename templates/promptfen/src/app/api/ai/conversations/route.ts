import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { createConversation, listConversations } from '@/services/ai.service';

const createConversationSchema = z.object({
  title: z.string().min(1).max(140).optional(),
  provider: z.enum(['demo', 'openai', 'anthropic']).optional(),
  model: z.string().min(1).max(80).optional(),
  systemPrompt: z.string().min(1).max(4000).optional(),
  maxTokens: z.number().int().min(1000).max(16000).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const search = request.nextUrl.searchParams.get('search') ?? undefined;
    return jsonResponse(await listConversations(session.userId, search));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const input = createConversationSchema.parse(await request.json());
    return jsonResponse(await createConversation(session.userId, input), 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
