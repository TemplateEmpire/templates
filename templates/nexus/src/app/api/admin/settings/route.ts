/**
 * GET /api/admin/settings — Phase 4 B7.
 *
 * Lists application settings. Secret values are masked. Optional `?category=`
 * filters to a single category (general / security / email / integrations).
 * Permission: `settings:read`.
 */
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { listSettings } from '@/services/settings.service';

const querySchema = z.object({
  category: z
    .string()
    .max(32)
    .regex(/^[a-z0-9_-]+$/i, 'Category must be alphanumeric/underscore/hyphen only')
    .optional(),
});

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:settings:list',
    );
    if (limited) return limited;

    await requirePermission(request, 'settings:read');

    const params = querySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );

    const items = await listSettings(params.category);
    return jsonResponse({ items });
  } catch (error) {
    return handleApiError(error, request);
  }
}
