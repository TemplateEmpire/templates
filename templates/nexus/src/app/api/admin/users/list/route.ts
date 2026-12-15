/**
 * GET /api/admin/users/list — paginated, sortable, searchable user list for
 * the admin DataTable. Permission: users:read.
 *
 * Composes against the Phase 3.4 DataTable primitive — server-side ILIKE
 * search across name + email; sortable on name / email / status / createdAt /
 * updatedAt. Page size capped at 100.
 *
 * Returns the result shape the DataTable React component expects:
 *   { data: { items, meta: { total, page, pageSize, hasMore } } }
 *
 * Soft-deleted users are excluded by default. Filter the table by status to
 * also include suspended users (deletion is a separate `status='deleted'`-like
 * state once `deletedAt` is set; the UI currently hides them).
 */
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { and, eq, gte, inArray, isNull, lte, sql, type SQL } from 'drizzle-orm';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { executeDataTableQuery } from '@/lib/data-table/server';
import type { DataTableColumn } from '@/lib/data-table/types';
import { db } from '@/lib/db';
import { auditLog, users } from '@/lib/db/schema';

interface AdminUserListRow {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  emailVerified: boolean;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

const listColumns: DataTableColumn<AdminUserListRow>[] = [
  { id: 'name', label: 'Name', sortable: true, type: 'string', searchable: true },
  { id: 'email', label: 'Email', sortable: true, type: 'string', searchable: true },
  { id: 'role', label: 'Role', sortable: true, type: 'string', searchable: false },
  { id: 'status', label: 'Status', sortable: true, type: 'string', searchable: false },
  { id: 'createdAt', label: 'Created', sortable: true, type: 'date', searchable: false },
  { id: 'updatedAt', label: 'Updated', sortable: true, type: 'date', searchable: false },
];

// Phase 4 B3: per-column filter — `createdAt` date-range. Inputs are ISO date
// strings (`YYYY-MM-DD`). The `to` bound is end-of-day inclusive; we widen it
// at filter-build time rather than asking the client to pass an exact ISO
// timestamp. Strings are validated as ISO-shaped to keep stale URL params
// from blowing up the route.
const isoDateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
  .optional();

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
  sort: z.string().optional(),
  search: z.string().optional(),
  status: z.enum(['all', 'active', 'pending', 'suspended']).default('all'),
  role: z.enum(['all', 'admin', 'editor', 'viewer']).default('all'),
  createdFrom: isoDateString,
  createdTo: isoDateString,
  /**
   * Phase 4 B3 — when present, the route returns ONLY the id column for ALL
   * matching rows (capped at 100, mirroring the bulk-op cap). Used by the
   * "Select all N matching" link to populate the selection set without a
   * second round-trip schema. Page / pageSize are ignored in this mode.
   */
  idsOnly: z.coerce.boolean().optional(),
});

function parseSort(raw: string | undefined) {
  if (!raw) return [];
  return raw
    .split(',')
    .map((seg) => {
      const [column, direction] = seg.split(':');
      if (!column) return null;
      return { column, direction: direction === 'desc' ? ('desc' as const) : ('asc' as const) };
    })
    .filter((spec): spec is { column: string; direction: 'asc' | 'desc' } => spec !== null);
}

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'admin:users:list');
    if (limited) return limited;

    await requirePermission(request, 'users:read');

    const params = querySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );

    // Status / role filters compose with the ILIKE search via combined WHERE.
    const conditions: SQL[] = [isNull(users.deletedAt)];
    if (params.status !== 'all') conditions.push(eq(users.status, params.status));
    if (params.role !== 'all') conditions.push(eq(users.role, params.role));
    if (params.createdFrom) {
      conditions.push(gte(users.createdAt, `${params.createdFrom}T00:00:00.000Z`));
    }
    if (params.createdTo) {
      // Inclusive end-of-day so the date pill maps to the user's intuition.
      conditions.push(lte(users.createdAt, `${params.createdTo}T23:59:59.999Z`));
    }

    // idsOnly mode: stream only the id column, capped at the bulk-op cap.
    // Used by "Select all N matching" — the consumer fetches at most 100
    // ids and the bulk endpoint refuses anything larger.
    if (params.idsOnly) {
      const idRows = await db
        .select({ id: users.id })
        .from(users)
        .where(and(...conditions))
        .limit(100);
      return jsonResponse({ ids: idRows.map((r) => r.id) });
    }

    const result = await executeDataTableQuery<AdminUserListRow>({
      table: users,
      columns: listColumns,
      query: {
        page: params.page,
        pageSize: params.pageSize,
        sort: parseSort(params.sort),
        search: params.search,
      },
      where: and(...conditions),
      transform: (row) => ({
        id: String(row.id),
        email: String(row.email),
        name: String(row.name),
        role: String(row.role),
        status: String(row.status ?? 'active'),
        emailVerified: Boolean(row.emailVerified),
        avatarUrl: (row.avatarUrl as string | null) ?? null,
        createdAt: String(row.createdAt),
        updatedAt: String(row.updatedAt),
        lastLoginAt: null,
      }),
    });

    // Hydrate lastLoginAt for the rendered page only (avoids a left-join with
    // a window function that Drizzle does not portably express).
    if (result.items.length > 0) {
      const userIds = result.items.map((u) => u.id);
      const loginRows = await db
        .select({
          userId: auditLog.userId,
          createdAt: sql<string>`max(${auditLog.createdAt})`,
        })
        .from(auditLog)
        .where(and(inArray(auditLog.userId, userIds), eq(auditLog.action, 'user.login')))
        .groupBy(auditLog.userId);
      const map = new Map<string, string>();
      for (const row of loginRows) {
        if (row.userId) map.set(row.userId, row.createdAt);
      }
      for (const item of result.items) {
        item.lastLoginAt = map.get(item.id) ?? null;
      }
    }

    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
