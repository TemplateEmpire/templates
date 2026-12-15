import { describe, expect, it } from 'vitest';

describe('developer documentation routes', () => {
  it('ships a /docs page because landing CTAs and SITE_CONFIG link to it', async () => {
    const page = await import('@/app/(marketing)/docs/page');

    expect(page.default).toBeTypeOf('function');
  });

  it('ships a public /api/docs API reference route', async () => {
    const route = await import('@/app/api/docs/route');

    expect(route.GET).toBeTypeOf('function');
  });
});
