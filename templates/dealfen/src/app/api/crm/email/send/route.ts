import { NextRequest } from 'next/server';
import { z } from 'zod';

import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { sendCrmTemplateEmail } from '@/services/crm-email.service';

const sendSchema = z.object({
  templateId: z.string().min(1),
  contactId: z.string().min(1),
  dealId: z.string().nullable().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const input = sendSchema.parse(await request.json());
    return jsonResponse(await sendCrmTemplateEmail(session.userId, input, request.nextUrl.origin), 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
