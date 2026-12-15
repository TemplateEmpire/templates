import { z } from 'zod';

export const checkoutSchema = z.object({
  planId: z.string().uuid('Invalid plan ID'),
  interval: z.enum(['monthly', 'annual']),
});

export const invoicesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
