import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { quoteCart } from '@/lib/commerce/service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    return jsonResponse(await quoteCart(body));
  } catch (error) {
    return handleApiError(error, request);
  }
}

