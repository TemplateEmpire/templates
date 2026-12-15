import { z } from 'zod';

export const auditLogQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  action: z.string().trim().max(50).optional(),
  entityType: z.string().trim().max(50).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type AuditLogQueryInput = z.infer<typeof auditLogQuerySchema>;
