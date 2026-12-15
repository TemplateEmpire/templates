import { z } from 'zod';

// ─── API Keys ───────────────────────────────────────────
export const createApiKeySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  currentPassword: z.string().min(1).max(256).optional(),
});

// ─── Webhooks ───────────────────────────────────────────
const validEventTypes = [
  'subscription.created',
  'subscription.updated',
  'subscription.cancelled',
  'invoice.paid',
  'api_key.created',
  'api_key.revoked',
] as const;

export const createWebhookSchema = z.object({
  url: z.string().url('Must be a valid URL').max(2048).refine((url) => /^https?:\/\//i.test(url), 'URL must use http or https'),
  events: z
    .array(z.enum(validEventTypes))
    .min(1, 'At least one event is required')
    .max(6)
    .refine((arr) => new Set(arr).size === arr.length, 'Duplicate events are not allowed'),
});

export const updateWebhookSchema = z.object({
  url: z.string().url('Must be a valid URL').max(2048).refine((url) => /^https?:\/\//i.test(url), 'URL must use http or https').optional(),
  events: z
    .array(z.enum(validEventTypes))
    .min(1)
    .max(6)
    .refine((arr) => new Set(arr).size === arr.length, 'Duplicate events are not allowed')
    .optional(),
  active: z.boolean().optional(),
});

export const webhookDeliveriesSchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
  cursor: z.string().max(100).optional(),
});

export type CreateApiKeyInput = z.infer<typeof createApiKeySchema>;
export type CreateWebhookInput = z.infer<typeof createWebhookSchema>;
export type UpdateWebhookInput = z.infer<typeof updateWebhookSchema>;
