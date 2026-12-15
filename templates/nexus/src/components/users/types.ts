/**
 * Shared types for the admin User & Role Management UI (Phase 4 B2).
 * Mirrors the JSON shapes the /api/admin/users/* routes return.
 */
export type AdminUserStatus = 'active' | 'pending' | 'suspended';
export type AdminRoleSlug = 'admin' | 'editor' | 'viewer';

export interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  role: string;
  status: AdminUserStatus;
  emailVerified: boolean;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export interface AdminUserDetail extends AdminUserRow {
  bio: string | null;
  hasPassword: boolean;
  lockedUntil: string | null;
  deletedAt: string | null;
}

export interface AdminUserListResponse {
  data: {
    items: AdminUserRow[];
    meta: { total: number; page: number; pageSize: number; hasMore: boolean };
  };
}

export interface AdminRolesResponse {
  data: {
    roles: Array<{
      id: string;
      slug: string;
      label: string;
      description: string | null;
      isSystem: boolean;
      userCount: number;
      permissions: Array<{ id: string; slug: string; label: string; group: string }>;
    }>;
    permissionsByGroup: Record<string, Array<{ id: string; slug: string; label: string }>>;
  };
}

export interface LoginActivityEntry {
  id: string;
  action: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  details: Record<string, unknown> | null;
}

export interface AdminSessionRow {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  expiresAt: string;
  createdAt: string;
}
