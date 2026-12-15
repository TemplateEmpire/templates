/**
 * Validation schemas for the Phase 4 B4 import / export surface.
 *
 * Kept separate from `admin-users.schema.ts` so the future Phase 5 family
 * imports (CRM contacts, products, etc.) can extend `entityType` without
 * touching the user-management validators.
 */
import { z } from 'zod';

export const exportFormatSchema = z.enum(['csv', 'json']);

const isoDateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
  .optional();

export const exportQuerySchema = z.object({
  format: exportFormatSchema.default('csv'),
  status: z.enum(['all', 'active', 'pending', 'suspended']).default('all'),
  role: z.enum(['all', 'admin', 'editor', 'viewer']).default('all'),
  createdFrom: isoDateString,
  createdTo: isoDateString,
});

export const parseImportSchema = z.object({
  uploadId: z.string().min(1).max(64),
  // Future-proofing: only 'users' is wired in B4, but the schema accepts the
  // string so Phase 5 can extend without a breaking change.
  entityType: z.string().min(1).max(32).default('users'),
});

export const columnMappingSchema = z.object({
  name: z.string().min(1).max(255),
  email: z.string().min(1).max(255),
  role: z.string().min(1).max(255),
  status: z.string().min(1).max(255).optional(),
});

export const validateImportSchema = z.object({
  sessionId: z.string().min(1).max(64),
  columnMapping: columnMappingSchema,
});

export const commitImportSchema = z.object({
  sessionId: z.string().min(1).max(64),
});

export const cancelImportSchema = z.object({
  sessionId: z.string().min(1).max(64),
});

export type ExportFormat = z.infer<typeof exportFormatSchema>;
export type ExportQuery = z.infer<typeof exportQuerySchema>;
export type ParseImportInput = z.infer<typeof parseImportSchema>;
export type ValidateImportInput = z.infer<typeof validateImportSchema>;
export type CommitImportInput = z.infer<typeof commitImportSchema>;
export type CancelImportInput = z.infer<typeof cancelImportSchema>;
export type ColumnMappingInput = z.infer<typeof columnMappingSchema>;
