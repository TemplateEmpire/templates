import { NextRequest } from 'next/server';
import { ForbiddenError } from '@/lib/errors';
import {
  requirePermission,
  type RequirePermissionResult,
} from '@/lib/auth/require-permission';

type ActivityAccessMode = 'read' | 'write';

const ACTIVITY_ENTITY_PERMISSIONS: Record<
  string,
  Record<ActivityAccessMode, string>
> = {
  user: { read: 'users:read', write: 'users:write' },
  users: { read: 'users:read', write: 'users:write' },
  role: { read: 'roles:read', write: 'roles:assign' },
  roles: { read: 'roles:read', write: 'roles:assign' },
  permission: { read: 'roles:read', write: 'roles:assign' },
  permissions: { read: 'roles:read', write: 'roles:assign' },
  data: { read: 'data:read', write: 'data:write' },
  import: { read: 'data:read', write: 'data:import' },
  imports: { read: 'data:read', write: 'data:import' },
  'import-session': { read: 'data:read', write: 'data:import' },
  'import-sessions': { read: 'data:read', write: 'data:import' },
  setting: { read: 'settings:read', write: 'settings:write' },
  settings: { read: 'settings:read', write: 'settings:write' },
  'system-setting': { read: 'settings:read', write: 'settings:write' },
  'system-settings': { read: 'settings:read', write: 'settings:write' },
  upload: { read: 'data:read', write: 'data:write' },
  uploads: { read: 'data:read', write: 'data:write' },
  audit: { read: 'audit:read', write: 'audit:export' },
  'audit-log': { read: 'audit:read', write: 'audit:export' },
  'audit-logs': { read: 'audit:read', write: 'audit:export' },
  webhook: { read: 'settings:read', write: 'settings:write' },
  webhooks: { read: 'settings:read', write: 'settings:write' },
  'api-key': { read: 'settings:read', write: 'settings:write' },
  'api-keys': { read: 'settings:read', write: 'settings:write' },
};

export async function requireActivityAccess(
  request: NextRequest,
  entityType: string,
  mode: ActivityAccessMode,
): Promise<RequirePermissionResult> {
  const requiredPermission = permissionForEntity(entityType, mode);
  return requirePermission(request, requiredPermission);
}

export async function hasActivityAccess(
  request: NextRequest,
  entityType: string,
  mode: ActivityAccessMode,
): Promise<boolean> {
  try {
    await requireActivityAccess(request, entityType, mode);
    return true;
  } catch {
    return false;
  }
}

function permissionForEntity(entityType: string, mode: ActivityAccessMode): string {
  const permissions = ACTIVITY_ENTITY_PERMISSIONS[normaliseEntityType(entityType)];
  if (!permissions) {
    throw new ForbiddenError('Unsupported activity entity type');
  }
  return permissions[mode];
}

function normaliseEntityType(entityType: string): string {
  return entityType.trim().toLowerCase().replace(/[_\s]+/g, '-');
}
