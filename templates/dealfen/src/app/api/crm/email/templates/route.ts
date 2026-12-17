import { NextRequest } from 'next/server';
import { z } from 'zod';

import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { createCrmEmailTemplate, listCrmEmailTemplates } from '@/services/crm-email.service';

const templateSchema = z.object({
  title: z.string().min(2).max(120),
  subject: z.string().min(2).max(180),
  body: z.string().min(2).max(5000),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    return jsonResponse(await listCrmEmailTemplates(session.userId));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const input = templateSchema.parse(await request.json());
    return jsonResponse(await createCrmEmailTemplate(session.userId, input), 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
