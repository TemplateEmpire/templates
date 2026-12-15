/**
 * Validation schemas for the admin User & Role Management API (Phase 4 B2).
 *
 * Kept separate from `user.schema.ts` (self-service profile validators) so the
 * admin surface and the user surface can evolve independently.
 */
import { z } from 'zod';

const ROLE_SLUGS = ['admin', 'editor', 'viewer'] as const;
const STATUS_VALUES = ['active', 'suspended', 'pending'] as const;

export const inviteUserSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Email must be valid')
    .max(255)
    .transform((e) => e.toLowerCase()),
  name: z.string().trim().min(1).max(100).optional(),
  roleSlug: z.enum(ROLE_SLUGS),
});

export const updateUserAsAdminSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    roleSlug: z.enum(ROLE_SLUGS).optional(),
    status: z.enum(STATUS_VALUES).optional(),
  })
  .refine(
    (val) =>
      val.name !== undefined || val.roleSlug !== undefined || val.status !== undefined,
    { message: 'At least one of name, roleSlug, or status must be provided' },
  );

export type InviteUserInput = z.infer<typeof inviteUserSchema>;
export type UpdateUserAsAdminInput = z.infer<typeof updateUserAsAdminSchema>;

export type AdminRoleSlug = (typeof ROLE_SLUGS)[number];
export type AdminUserStatus = (typeof STATUS_VALUES)[number];

/**
 * Phase 4 B3 — bulk operation payloads. The 100-id cap is enforced in BOTH
 * the validator (early reject before service work) AND the service (defence
 * in depth — never trust the route). Only `active` and `suspended` are valid
 * targets for bulk status; `pending` is not — invitations belong to the
 * singular invite flow, not a bulk transition.
 */
const BULK_STATUS_VALUES = ['active', 'suspended'] as const;

export const bulkUserIdsSchema = z
  .array(z.string().trim().min(1, 'Id must not be empty').max(64, 'Id is too long'))
  .min(1, 'At least one id is required')
  .max(100, 'Bulk operations are capped at 100 ids');

export const bulkUpdateStatusSchema = z.object({
  ids: bulkUserIdsSchema,
  status: z.enum(BULK_STATUS_VALUES),
});

export const bulkDeleteSchema = z.object({
  ids: bulkUserIdsSchema,
});

export type BulkUpdateStatusInput = z.infer<typeof bulkUpdateStatusSchema>;
export type BulkDeleteInput = z.infer<typeof bulkDeleteSchema>;
