/**
 * Shared client types for the Phase 4 B5 audit-log admin viewer.
 * Mirrors the server-side `AdminAuditLogRow` from `src/services/audit.service.ts`.
 */
export interface AdminAuditLogRow {
  id: string;
  userId: string | null;
  userName: string | null;
  userEmail: string | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
}

export interface AdminAuditLogListResponse {
  data: {
    items: AdminAuditLogRow[];
    meta: {
      total: number;
      page: number;
      pageSize: number;
      hasMore: boolean;
    };
  };
}
