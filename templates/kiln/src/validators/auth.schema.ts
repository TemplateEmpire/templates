import { z } from 'zod';
import { isCommonPassword } from './common-passwords';
import { hasMeaningfulCharacterDiversity, PASSWORD_POLICY_MESSAGES } from './password-policy';

export const passwordSchema = z
  .string()
  .min(12, PASSWORD_POLICY_MESSAGES.minLength)
  .max(256, 'Password must be at most 256 characters')
  .refine((val) => !isCommonPassword(val), PASSWORD_POLICY_MESSAGES.common)
  .refine((val) => hasMeaningfulCharacterDiversity(val), PASSWORD_POLICY_MESSAGES.lowDiversity);

export const registerSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Invalid email address')
    .max(255)
    .transform((e) => e.toLowerCase()),
  password: passwordSchema,
  name: z.string().trim().min(1, 'Name is required').max(100),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .max(255)
    .transform((e) => e.toLowerCase()),
  password: z.string().min(1, 'Password is required').max(256),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .max(255)
    .transform((e) => e.toLowerCase()),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1).max(256),
  password: passwordSchema,
});

export const magicLinkRequestSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .max(255)
    .transform((e) => e.toLowerCase()),
});

export const verifyTokenSchema = z.object({
  token: z.string().min(1).max(256),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(256).optional(),
  newPassword: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
