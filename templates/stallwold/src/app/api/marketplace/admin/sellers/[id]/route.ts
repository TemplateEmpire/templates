import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { updateSellerTrustStatus } from '@/services/marketplace.service';

const sellerStatusSchema = z.object({
  status: z.enum(['pending', 'active', 'suspended', 'rejected']),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'marketplace:admin:seller-status');
    if (limited) return limited;

    await requireAdmin(request);
    const { id } = await params;
    validateUUID(id, 'id');
    const input = sellerStatusSchema.parse(await request.json());
    const seller = await updateSellerTrustStatus(id, input.status);
    return jsonResponse({ seller });
  } catch (error) {
    return handleApiError(error, request);
  }
}
