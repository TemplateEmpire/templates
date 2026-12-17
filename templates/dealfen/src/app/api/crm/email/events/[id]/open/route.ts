import { NextRequest } from 'next/server';

import { handleApiError } from '@/lib/api-utils';
import { markCrmEmailOpened } from '@/services/crm-email.service';

const transparentGif = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==',
  'base64',
);

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (id) await markCrmEmailOpened(id);
    return new Response(transparentGif, {
      headers: {
        'Cache-Control': 'no-store',
        'Content-Type': 'image/gif',
      },
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
