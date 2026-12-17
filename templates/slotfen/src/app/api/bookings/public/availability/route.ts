import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getAvailableSlots, listAvailability } from '@/lib/booking/service';

export async function GET(request: NextRequest) {
  try {
    const service = request.nextUrl.searchParams.get('service') ?? undefined;
    return jsonResponse({
      availability: await listAvailability(service),
      availableSlots: await getAvailableSlots(service),
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
