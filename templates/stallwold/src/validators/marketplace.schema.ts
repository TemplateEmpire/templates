import { z } from 'zod';

export const marketplaceCheckoutSchema = z
  .object({
    orderId: z.string().min(1, 'orderId is required'),
  })
  .strip();

export type MarketplaceCheckoutInput = z.infer<typeof marketplaceCheckoutSchema>;
