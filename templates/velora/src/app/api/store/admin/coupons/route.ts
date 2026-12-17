import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { createStoreCoupon, listAdminCoupons } from '@/lib/commerce/service';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    return jsonResponse({ coupons: await listAdminCoupons() });
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    return jsonResponse(await createStoreCoupon(await request.json()), 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
