// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { requirePermission } from '@/lib/auth/require-permission';
import {
  hasActivityAccess,
  requireActivityAccess,
} from '@/lib/auth/activity-access';

vi.mock('@/lib/auth/require-permission', () => ({
  requirePermission: vi.fn(),
}));

const requirePermissionMock = vi.mocked(requirePermission);

function request(): NextRequest {
  return new NextRequest('http://localhost:3000/api/activities/users/user-1');
}

describe('activity access', () => {
  beforeEach(() => {
    requirePermissionMock.mockReset();
    requirePermissionMock.mockResolvedValue({
      userId: 'admin-1',
      session: { userId: 'admin-1', role: 'admin', authMethod: 'access_token' },
    });
  });

  it('maps user timelines to users:read/users:write', async () => {
    const req = request();

    await requireActivityAccess(req, 'users', 'read');
    await requireActivityAccess(req, 'user', 'write');

    expect(requirePermissionMock).toHaveBeenNthCalledWith(1, req, 'users:read');
    expect(requirePermissionMock).toHaveBeenNthCalledWith(2, req, 'users:write');
  });

  it('normalises entity type casing and separators', async () => {
    const req = request();

    await requireActivityAccess(req, 'System_Setting', 'write');

    expect(requirePermissionMock).toHaveBeenCalledWith(req, 'settings:write');
  });

  it('denies unsupported entity types before permission lookup', async () => {
    await expect(requireActivityAccess(request(), 'project', 'read')).rejects.toMatchObject({
      code: 'FORBIDDEN',
      statusCode: 403,
    });
    expect(requirePermissionMock).not.toHaveBeenCalled();
  });

  it('returns false for failed stream authorisation checks', async () => {
    requirePermissionMock.mockRejectedValueOnce(new Error('denied'));

    await expect(hasActivityAccess(request(), 'audit-log', 'read')).resolves.toBe(false);
  });
});
