import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getContactDetail, updateContact } from '@/services/crm.service';

const contactPatchSchema = z.object({
  firstName: z.string().min(1).max(80).optional(),
  lastName: z.string().min(1).max(80).optional(),
  email: z.string().email().max(255).optional(),
  phone: z.string().max(60).nullable().optional(),
  role: z.string().max(120).nullable().optional(),
  companyId: z.string().nullable().optional(),
  tags: z.array(z.string().max(40)).optional(),
  notes: z.string().max(5000).nullable().optional(),
});

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id } = await params;
    return jsonResponse(await getContactDetail(session.userId, id));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(request);
    const { id } = await params;
    const input = contactPatchSchema.parse(await request.json());
    return jsonResponse(await updateContact(session.userId, id, input));
  } catch (error) {
    return handleApiError(error, request);
  }
}
