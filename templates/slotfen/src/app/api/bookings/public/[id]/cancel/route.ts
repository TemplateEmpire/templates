import { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { cancelPublicBooking } from '@/lib/booking/service';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const token = typeof body?.token === 'string'
      ? body.token
      : request.nextUrl.searchParams.get('token');
    const booking = await cancelPublicBooking(id, token, body);
    if (!booking) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Invalid booking management token' } },
        { status: 403 },
      );
    }
    return jsonResponse({ booking });
  } catch (error) {
    return handleApiError(error, request);
  }
}
