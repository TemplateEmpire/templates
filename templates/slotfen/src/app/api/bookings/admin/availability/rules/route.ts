import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth/get-session';
import { upsertAvailabilityRule } from '@/lib/booking/service';

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const rule = await upsertAvailabilityRule(await request.json());
    return jsonResponse({ rule }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
