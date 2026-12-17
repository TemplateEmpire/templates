import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import {
  createStoreProduct,
  exportProductsCsv,
  listAdminProducts,
} from '@/lib/commerce/service';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);

    if (request.nextUrl.searchParams.get('format') === 'csv') {
      return new NextResponse(await exportProductsCsv(), {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="products.csv"',
        },
      });
    }

    return jsonResponse({ products: await listAdminProducts() });
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    return jsonResponse(await createStoreProduct(await request.json()), 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
