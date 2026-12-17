import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { updateSellerCommission } from '@/services/marketplace.service';

const commissionSchema = z.object({
  commissionRateBps: z.number().int().min(0).max(5000),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:admin:seller-commission');
    if (limited) return limited;

    await requireAdmin(request);
    const { id } = await params;
    validateUUID(id, 'id');
    const input = commissionSchema.parse(await request.json());
    const seller = await updateSellerCommission(id, input.commissionRateBps);
    return jsonResponse({ seller });
  } catch (error) {
    return handleApiError(error, request);
  }
}
