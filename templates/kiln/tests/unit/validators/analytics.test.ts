import { describe, expect, it } from 'vitest';
import { analyticsOverviewSchema, analyticsTrackSchema } from '@/validators/analytics.schema';

describe('analytics validators', () => {
  const start = '2026-01-01T00:00:00.000Z';
  const end = '2026-01-31T23:59:59.999Z';

  it('allows custom ranges only with explicit start and end dates', () => {
    const parsed = analyticsOverviewSchema.parse({ period: 'custom', start, end });

    expect(parsed).toEqual({ period: 'custom', start, end });
  });

  it('rejects custom range dates on preset periods', () => {
    const parsed = analyticsOverviewSchema.safeParse({ period: '30d', start, end });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues.map((issue) => issue.path.join('.'))).toEqual([
        'start',
        'end',
      ]);
    }
  });

  it('normalises analytics tracking payloads', () => {
    const parsed = analyticsTrackSchema.parse({
      pagePath: '/pricing?token=secret#section',
      referrer: 'https://example.com/welcome?magic=secret#top',
      sessionId: 'session-123',
    });

    expect(parsed).toEqual({
      eventType: 'page_view',
      pagePath: '/pricing',
      referrer: 'https://example.com/welcome',
      sessionId: 'session-123',
    });
  });

  it('rejects analytics tracking payloads without a session id', () => {
    expect(analyticsTrackSchema.safeParse({ pagePath: '/pricing' }).success).toBe(false);
  });
});
