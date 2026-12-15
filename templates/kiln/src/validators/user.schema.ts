import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1, 'Name cannot be empty').max(100).optional(),
  email: z.string().trim().email().max(255).transform((e) => e.toLowerCase()).optional(),
  currentPassword: z.string().min(1).max(256).optional(),
  bio: z.string().trim().max(500).optional(),
});

export const deleteAccountSchema = z.object({
  confirmEmail: z.string().trim().email().transform((e) => e.toLowerCase()),
  password: z.string().min(1).max(256).optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
