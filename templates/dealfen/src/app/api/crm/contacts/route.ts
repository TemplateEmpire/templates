import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { createContact, exportContactsCsv, listContacts } from '@/services/crm.service';

const contactSchema = z.object({
  firstName: z.string().min(1).max(80),
  lastName: z.string().min(1).max(80),
  email: z.string().email().max(255),
  phone: z.string().max(60).optional(),
  role: z.string().max(120).optional(),
  companyId: z.string().nullable().optional(),
  tags: z.array(z.string().max(40)).optional(),
  notes: z.string().max(5000).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    if (request.nextUrl.searchParams.get('format') === 'csv') {
      return new Response(await exportContactsCsv(session.userId), {
        headers: {
          'Content-Disposition': 'attachment; filename="crm-contacts.csv"',
          'Content-Type': 'text/csv; charset=utf-8',
        },
      });
    }
    return jsonResponse(await listContacts(session.userId, request.nextUrl.searchParams.get('search') ?? undefined));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const input = contactSchema.parse(await request.json());
    return jsonResponse(await createContact(session.userId, input), 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
