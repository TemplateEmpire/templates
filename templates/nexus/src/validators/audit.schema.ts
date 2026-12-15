import { z } from 'zod';

export const auditLogQuerySchema = z.object({
  action: z.string().trim().max(50).optional(),
  entityType: z.string().trim().max(50).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type AuditLogQueryInput = z.infer<typeof auditLogQuerySchema>;

// ─── Admin viewer (Phase 4 B5) ───────────────────────────────────────

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
  .optional();

const SORT_FIELDS = ['createdAt', 'userName', 'action'] as const;
type SortField = (typeof SORT_FIELDS)[number];

function isSortField(value: string): value is SortField {
  return (SORT_FIELDS as readonly string[]).includes(value);
}

export const adminAuditLogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(50),
  sort: z.string().optional(),
  search: z.string().trim().max(200).optional(),
  userId: z.string().uuid().optional(),
  /** Comma-separated list of action slugs. */
  actions: z
    .string()
    .optional()
    .transform((raw) =>
      raw
        ? raw
            .split(',')
            .map((a) => a.trim())
            .filter((a) => a.length > 0 && a.length <= 80)
        : [],
    ),
  entityType: z.string().trim().max(80).optional(),
  entityId: z.string().trim().max(120).optional(),
  /** YYYY-MM-DD inclusive lower bound. */
  from: isoDate,
  /** YYYY-MM-DD inclusive upper bound (end-of-day). */
  to: isoDate,
});

export type AdminAuditLogQueryInput = z.infer<typeof adminAuditLogQuerySchema>;

export function parseAdminAuditSort(
  raw: string | undefined,
): Array<{ column: SortField; direction: 'asc' | 'desc' }> {
  if (!raw) return [];
  const out: Array<{ column: SortField; direction: 'asc' | 'desc' }> = [];
  for (const seg of raw.split(',')) {
    const [column, direction] = seg.split(':');
    if (!column || !isSortField(column)) continue;
    out.push({
      column,
      direction: direction === 'desc' ? 'desc' : 'asc',
    });
  }
  return out;
}

export const adminAuditLogExportSchema = adminAuditLogQuerySchema.extend({
  format: z.enum(['csv', 'json']).default('csv'),
});

export type AdminAuditLogExportInput = z.infer<typeof adminAuditLogExportSchema>;
