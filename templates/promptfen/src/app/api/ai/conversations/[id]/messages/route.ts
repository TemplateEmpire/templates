import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireVerifiedSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { sendAiMessage } from '@/services/ai.service';

const messageSchema = z.object({
  content: z.string().min(1).max(12000),
});

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const session = await requireVerifiedSession(request);
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.aiGeneration,
      `ai:message:${session.userId}`,
    );
    if (limited) return limited;

    const { id } = await params;
    const input = messageSchema.parse(await request.json());
    const result = await sendAiMessage(session.userId, id, input.content);

    if (!request.headers.get('accept')?.includes('text/event-stream')) {
      return jsonResponse(result, 201);
    }

    const encoder = new TextEncoder();
    const chunks = chunkText(result.assistantMessage?.content ?? '');
    return new Response(
      new ReadableStream({
        start(controller) {
          for (const chunk of chunks) {
            controller.enqueue(encoder.encode(`event: chunk\ndata: ${JSON.stringify({ chunk })}\n\n`));
          }
          controller.enqueue(encoder.encode(`event: done\ndata: ${JSON.stringify(result)}\n\n`));
          controller.close();
        },
      }),
      {
        status: 201,
        headers: {
          'Cache-Control': 'no-store',
          'Content-Type': 'text/event-stream; charset=utf-8',
        },
      },
    );
  } catch (error) {
    return handleApiError(error, request);
  }
}

function chunkText(text: string): string[] {
  const words = text.split(/(\s+)/).filter(Boolean);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += 10) {
    chunks.push(words.slice(i, i + 10).join(''));
  }
  return chunks.length > 0 ? chunks : [text];
}
