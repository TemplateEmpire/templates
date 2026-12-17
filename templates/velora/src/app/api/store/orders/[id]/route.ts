import { NextRequest, NextResponse } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getBrowserStreamSession } from '@/lib/auth/get-session';
import { getOrderForAccess } from '@/lib/commerce/service';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const session = await getBrowserStreamSession(request);
    const order = await getOrderForAccess(id, {
      orderAccessToken: request.nextUrl.searchParams.get('orderAccessToken'),
      session,
    });
    if (!order) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Order not found' } },
        { status: 404 },
      );
    }
    return jsonResponse({ order });
  } catch (error) {
    return handleApiError(error, request);
  }
}

