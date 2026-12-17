import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { listCategories } from '@/lib/commerce/service';

export async function GET() {
  try {
    return jsonResponse({ categories: await listCategories() });
  } catch (error) {
    return handleApiError(error);
  }
}

