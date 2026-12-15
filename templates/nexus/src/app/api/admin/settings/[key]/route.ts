/**
 * GET  /api/admin/settings/[key] — read a single setting (with type metadata).
 * PUT  /api/admin/settings/[key] — update a single setting value.
 *
 * Phase 4 B7. GET requires `settings:read`, PUT requires `settings:write`.
 * Secret values are masked on read; PUT validates type/metadata before
 * writing and audit-logs every successful change as `setting.updated`.
 *
 * Editors get 403 on PUT (they have `settings:read` only).
 */
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { NotFoundError, ValidationError } from '@/lib/errors';
import { getSettingTyped, setSetting } from '@/services/settings.service';

const KEY_RE = /^[a-z0-9_.-]+$/i;
const MAX_KEY_LENGTH = 128;

function assertValidKey(key: string): void {
  if (!key || key.length > MAX_KEY_LENGTH || !KEY_RE.test(key)) {
    throw new ValidationError([
      { field: 'key', message: 'Setting key must be alphanumeric with dot/underscore/hyphen' },
    ]);
  }
}

const putBodySchema = z.object({
  // `value` may legitimately be `false`, `0`, `""`, or `null` — we cannot use
  // `.refine(v => v !== undefined)` shorthand without `unknown()` first.
  value: z.unknown(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> },
) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:settings:get',
    );
    if (limited) return limited;

    // Reveal requires `settings:write` so a viewer cannot bypass the mask.
    const url = new URL(request.url);
    const wantReveal = url.searchParams.get('reveal') === 'true';
    if (wantReveal) {
      await requirePermission(request, 'settings:write');
    } else {
      await requirePermission(request, 'settings:read');
    }

    const { key } = await params;
    assertValidKey(key);
    const setting = await getSettingTyped(key, { revealSecret: wantReveal });
    if (!setting) {
      throw new NotFoundError('Setting', key);
    }
    return jsonResponse({ setting });
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> },
) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:settings:put',
    );
    if (limited) return limited;

    const { userId } = await requirePermission(request, 'settings:write');

    const { key } = await params;
    assertValidKey(key);

    const body = await request.json();
    const parsed = putBodySchema.parse(body);
    if (!('value' in parsed) || parsed.value === undefined) {
      throw new ValidationError([
        { field: 'value', message: 'Body must include a `value` property' },
      ]);
    }

    const updated = await setSetting(key, parsed.value, userId);
    return jsonResponse({ setting: updated });
  } catch (error) {
    return handleApiError(error, request);
  }
}
