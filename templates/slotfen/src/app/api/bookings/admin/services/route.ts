import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth/get-session';
import { createBookingService, listServices } from '@/lib/booking/service';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    return jsonResponse({ services: await listServices() });
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const service = await createBookingService(await request.json());
    return jsonResponse({ service }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
