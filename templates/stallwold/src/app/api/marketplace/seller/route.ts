import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { updateSellerSettings } from '@/services/marketplace.service';

const sellerSettingsSchema = z.object({
  storeName: z.string().min(2).max(120).optional(),
  tagline: z.string().max(180).nullable().optional(),
  bio: z.string().max(2000).nullable().optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:seller:update');
    if (limited) return limited;

    const session = await requireSession(request);
    const input = sellerSettingsSchema.parse(await request.json());
    const seller = await updateSellerSettings(session.userId, input);
    return jsonResponse({ seller });
  } catch (error) {
    return handleApiError(error, request);
  }
}
