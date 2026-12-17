import { describe, expect, it } from 'vitest';
import { createWebhookSchema } from '@/validators/integration.schema';

describe('integration validators', () => {
  it('allows commerce order lifecycle webhook event subscriptions', () => {
    expect(() => createWebhookSchema.parse({
      url: 'https://example.com/webhooks/orders',
      events: ['order.created', 'order.shipped'],
    })).not.toThrow();
  });
});
