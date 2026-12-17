import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { updateStoreOrderStatus } from '@/lib/commerce/service';

const updateOrderStatusSchema = z.object({
  status: z.enum([
    'pending_payment',
    'processing',
    'paid',
    'fulfilled',
    'shipped',
    'delivered',
    'cancelled',
    'refunded',
  ]),
  label: z.string().min(1).max(180).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const body = updateOrderStatusSchema.parse(await request.json());
    return jsonResponse(await updateStoreOrderStatus(id, body.status, body.label));
  } catch (error) {
    return handleApiError(error, request);
  }
}
