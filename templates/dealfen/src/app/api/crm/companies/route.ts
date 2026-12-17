import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { createCompany, listCompanies } from '@/services/crm.service';

const companySchema = z.object({
  name: z.string().min(1).max(180),
  domain: z.string().max(180).optional(),
  industry: z.string().max(120).optional(),
  notes: z.string().max(5000).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    return jsonResponse(await listCompanies(session.userId));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const input = companySchema.parse(await request.json());
    return jsonResponse(await createCompany(session.userId, input), 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
