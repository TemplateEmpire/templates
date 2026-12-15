import { handleApiError, jsonResponse } from '@/lib/api-utils';

export async function GET() {
  try {
    return jsonResponse({
      google: false,
      github: false,
      magicLink: false,
      selfRegistration: false,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
