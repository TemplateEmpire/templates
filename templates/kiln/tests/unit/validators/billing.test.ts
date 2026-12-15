// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { checkoutSchema, invoicesQuerySchema } from '@/validators/billing.schema';

describe('billing validators', () => {
  it('accepts valid checkout payloads', async () => {
    const result = checkoutSchema.parse({
      planId: '123e4567-e89b-12d3-a456-426614174000',
      interval: 'monthly',
    });

    expect(result.interval).toBe('monthly');
  });

  it('rejects invalid checkout payloads', async () => {
    expect(() =>
      checkoutSchema.parse({
        planId: 'bad-plan-id',
        interval: 'weekly',
      }),
    ).toThrow();
  });

  it('coerces and defaults invoice query params', async () => {
    expect(invoicesQuerySchema.parse({})).toEqual({
      page: 1,
      limit: 20,
    });

    expect(
      invoicesQuerySchema.parse({
        page: '2',
        limit: '50',
      }),
    ).toEqual({
      page: 2,
      limit: 50,
    });
  });
});
