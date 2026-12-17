import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { deleteStoreProduct, updateStoreProduct } from '@/lib/commerce/service';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    return jsonResponse(await updateStoreProduct(id, await request.json()));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    return jsonResponse(await deleteStoreProduct(id));
  } catch (error) {
    return handleApiError(error, request);
  }
}
