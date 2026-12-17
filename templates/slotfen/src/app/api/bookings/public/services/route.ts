import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { listServices } from '@/lib/booking/service';

export async function GET() {
  try {
    return jsonResponse({ services: await listServices() });
  } catch (error) {
    return handleApiError(error);
  }
}
