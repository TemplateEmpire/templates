import { NextRequest } from 'next/server';
import { z } from 'zod';

import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { ValidationError } from '@/lib/errors';
import { deleteCrmEmailTemplate, updateCrmEmailTemplate } from '@/services/crm-email.service';

const templateSchema = z.object({
  title: z.string().min(2).max(120).optional(),
  subject: z.string().min(2).max(180).optional(),
  body: z.string().min(2).max(5000).optional(),
});

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id } = await params;
    if (!id) throw new ValidationError([{ field: 'id', message: 'Template id is required' }]);
    const input = templateSchema.parse(await request.json());
    return jsonResponse(await updateCrmEmailTemplate(session.userId, id, input));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id } = await params;
    if (!id) throw new ValidationError([{ field: 'id', message: 'Template id is required' }]);
    return jsonResponse(await deleteCrmEmailTemplate(session.userId, id));
  } catch (error) {
    return handleApiError(error, request);
  }
}
