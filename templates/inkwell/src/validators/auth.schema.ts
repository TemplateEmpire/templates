import { z } from 'zod';
import { isCommonPassword } from './common-passwords';

export const passwordSchema = z
  .string()
  .min(12, 'Password must be at least 12 characters')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[0-9]/, 'Password must contain a number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain a special character')
  .refine((val) => !isCommonPassword(val), 'This password is too common. Please choose a stronger one');

export const registerSchema = z.object({
  email: z.string().trim().email('Invalid email address').max(255).transform((e) => e.toLowerCase()),
  password: passwordSchema,
  name: z.string().trim().min(1, 'Name is required').max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(255).transform((e) => e.toLowerCase()),
  password: z.string().min(1, 'Password is required').max(256),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(255).transform((e) => e.toLowerCase()),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1).max(256),
  password: passwordSchema,
});

export const magicLinkRequestSchema = z.object({
  email: z.string().trim().email().max(255).transform((e) => e.toLowerCase()),
});

export const verifyTokenSchema = z.object({
  token: z.string().min(1).max(256),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(256),
  newPassword: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
