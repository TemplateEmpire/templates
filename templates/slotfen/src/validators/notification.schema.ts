import { z } from 'zod';

export const notificationListSchema = z.object({
  unread: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  cursor: z.string().max(100).optional(),
});

export const notificationPreferencesUpdateSchema = z.object({
  preferences: z
    .array(
      z.object({
        type: z.string().trim().min(1).max(50),
        emailEnabled: z.boolean(),
        inAppEnabled: z.boolean(),
      }),
    )
    .min(1)
    .max(20),
});

export type NotificationListInput = z.infer<typeof notificationListSchema>;
export type NotificationPreferencesUpdateInput = z.infer<typeof notificationPreferencesUpdateSchema>;
