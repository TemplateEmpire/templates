import { z } from 'zod';

export const profileVisibilitySchema = z.enum(['public', 'private']);

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1, 'Name cannot be empty').max(100).optional(),
  email: z.string().trim().email().max(255).transform((e) => e.toLowerCase()).optional(),
  bio: z.string().trim().max(500).optional(),
  profileVisibility: profileVisibilitySchema.optional(),
});

export const deleteAccountSchema = z.object({
  confirmEmail: z.string().trim().email().transform((e) => e.toLowerCase()),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
