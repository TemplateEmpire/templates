import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { getProfile, updateProfile } from '@/services/user.service';
import {
  updateProfileSchema,
  deleteAccountSchema,
  type UpdateProfileInput,
} from '@/validators/user.schema';
import { handleApiError, jsonResponse, readJsonBody } from '@/lib/api-utils';
import { AppError } from '@/lib/errors';
import { logAction } from '@/services/audit.service';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { clearRefreshTokenCookie } from '@/lib/auth/cookie';
import {
  assertAccountDeletionReauthenticated,
  requestAccountDeletion,
} from '@/services/account-deletion.service';

function emailDomain(email: string): string {
  return email.split('@')[1]?.toLowerCase() ?? '';
}

type ProfileSnapshot = Awaited<ReturnType<typeof getProfile>>;

function changedProfileFields(
  before: ProfileSnapshot,
  after: ProfileSnapshot,
  input: UpdateProfileInput,
): string[] {
  const fields: string[] = [];
  const beforeRecord = before as unknown as Record<string, unknown>;
  const afterRecord = after as unknown as Record<string, unknown>;

  if (input.name !== undefined && before.name !== after.name) fields.push('name');
  if (input.bio !== undefined && before.bio !== after.bio) fields.push('bio');
  if (input.email !== undefined && before.email !== after.email) fields.push('email');
  if (
    'profileVisibility' in input &&
    beforeRecord.profileVisibility !== afterRecord.profileVisibility
  ) {
    fields.push('profileVisibility');
  }

  return fields;
}

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'user:me');
    if (limited) return limited;

    const session = await requireSession(request);
    const profile = await getProfile(session.userId);
    return jsonResponse(profile);
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'user:me:update');
    if (limited) return limited;

    const session = await requireSession(request);
    const body = await readJsonBody(request);
    const input = updateProfileSchema.parse(body);
    const previousProfile = await getProfile(session.userId);
    const profile = await updateProfile(session.userId, input);
    const changedFields = changedProfileFields(previousProfile, profile, input);
    const profileFields = changedFields.filter((field) => field !== 'email');
    if (profileFields.length > 0) {
      await logAction({
        userId: session.userId,
        action: 'user.profile.update',
        details: { fields: profileFields },
        ipAddress: getClientIp(request),
        userAgent: request.headers.get('user-agent'),
      });
    }
    if (changedFields.includes('email')) {
      await logAction({
        userId: session.userId,
        action: 'user.email.change',
        details: {
          fields: ['email'],
          previousDomain: emailDomain(previousProfile.email),
          newDomain: emailDomain(profile.email),
        },
        ipAddress: getClientIp(request),
        userAgent: request.headers.get('user-agent'),
      });
    }
    return jsonResponse(profile);
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.auth, 'user:me:delete');
    if (limited) return limited;

    const session = await requireSession(request);
    const body = await readJsonBody(request);
    const { confirmEmail, password } = deleteAccountSchema.parse(body);

    const profile = await getProfile(session.userId);
    if (confirmEmail !== profile.email) {
      throw new AppError('VALIDATION_ERROR', 'Confirmation email does not match', 400);
    }
    await assertAccountDeletionReauthenticated({
      userId: session.userId,
      sessionId: session.sessionId,
      password,
    });

    const result = await requestAccountDeletion({
      userId: session.userId,
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    await logAction({
      userId: session.userId,
      action: 'user.delete',
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
      details: { deletionType: 'soft_delete' },
    });

    const response = jsonResponse(result);
    clearRefreshTokenCookie(response);
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
