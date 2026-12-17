import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { saveCartLine } from '@/lib/commerce/service';

const saveCartLineSchema = z.object({
  guestKey: z.string().min(8).max(120).optional(),
  productSlug: z.string().min(1),
  variantId: z.string().optional(),
  quantity: z.number().int().min(1).max(20),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request);
    const body = saveCartLineSchema.parse(await request.json());
    return jsonResponse(await saveCartLine({ ...body, userId: session?.userId }));
  } catch (error) {
    return handleApiError(error, request);
  }
}
