import { NextRequest } from 'next/server';
import { z } from 'zod';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { validateCoupon } from '@/lib/commerce/service';

const schema = z.object({
  code: z.string().min(1),
  subtotalCents: z.number().int().min(0),
});

export async function POST(request: NextRequest) {
  try {
    const body = schema.parse(await request.json());
    const coupon = await validateCoupon(body.code, body.subtotalCents);
    return jsonResponse({ valid: Boolean(coupon), coupon });
  } catch (error) {
    return handleApiError(error, request);
  }
}

