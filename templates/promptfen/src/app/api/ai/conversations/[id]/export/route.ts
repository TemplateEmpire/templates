import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError } from '@/lib/api-utils';
import { exportConversation } from '@/services/ai.service';

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id } = await params;
    const rawFormat = request.nextUrl.searchParams.get('format');
    const format = rawFormat === 'json' || rawFormat === 'text' ? rawFormat : 'markdown';
    const body = await exportConversation(session.userId, id, format);
    const extension = format === 'markdown' ? 'md' : format;
    return new Response(body, {
      headers: {
        'Content-Disposition': `attachment; filename="promptfen-conversation.${extension}"`,
        'Content-Type': format === 'json' ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8',
      },
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
