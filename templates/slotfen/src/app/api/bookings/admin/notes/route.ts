import { NextRequest } from 'next/server';
import { notFound } from 'next/navigation';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth/get-session';
import { addAdminNote } from '@/lib/booking/service';

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const booking = await addAdminNote(await request.json());
    if (!booking) notFound();
    return jsonResponse({ booking });
  } catch (error) {
    return handleApiError(error, request);
  }
}
