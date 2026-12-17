import { NextRequest } from 'next/server';

import { getBrowserStreamSession } from '@/lib/auth/get-session';
import { createSSEResponse } from '@/lib/events/sse';
import { projectHubWorkspaceChannel, type BoardwoldEvent } from '@/services/boardwold.service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const session = await getBrowserStreamSession(request);

  return createSSEResponse<BoardwoldEvent>({
    channel: projectHubWorkspaceChannel(session?.userId ?? 'anonymous'),
    signal: request.signal,
    authorize: () => session !== null,
  });
}
