import { z } from 'zod';

export const periodSchema = z.enum(['7d', '30d', '90d', 'custom']).default('30d');

const rangeFields = {
  period: periodSchema,
  start: z.string().datetime().optional(),
  end: z.string().datetime().optional(),
};

interface AnalyticsRangeInput {
  period?: '7d' | '30d' | '90d' | 'custom';
  start?: string;
  end?: string;
}

function validateCustomRange(value: AnalyticsRangeInput, ctx: z.RefinementCtx) {
  if (value.period !== 'custom') {
    if (value.start) {
      ctx.addIssue({
        code: 'custom',
        path: ['start'],
        message: 'start is only allowed when period is custom',
      });
    }
    if (value.end) {
      ctx.addIssue({
        code: 'custom',
        path: ['end'],
        message: 'end is only allowed when period is custom',
      });
    }
    return;
  }

  if (!value.start) {
    ctx.addIssue({
      code: 'custom',
      path: ['start'],
      message: 'start is required when period is custom',
    });
  }
  if (!value.end) {
    ctx.addIssue({
      code: 'custom',
      path: ['end'],
      message: 'end is required when period is custom',
    });
  }
  if (value.start && value.end && new Date(value.start) > new Date(value.end)) {
    ctx.addIssue({
      code: 'custom',
      path: ['end'],
      message: 'end must be after start',
    });
  }
}

export const analyticsOverviewSchema = z.object(rangeFields).superRefine(validateCustomRange);

export const analyticsSourcesSchema = z.object(rangeFields).superRefine(validateCustomRange);

export const analyticsPagesSchema = z.object({
  ...rangeFields,
  sort: z.enum(['views', 'visitors', 'avgTime']).default('views'),
  order: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
}).superRefine(validateCustomRange);

export const analyticsExportSchema = z.object(rangeFields).superRefine(validateCustomRange);

export const analyticsTrackSchema = z.object({
  eventType: z.string().trim().min(1).max(30).default('page_view'),
  pagePath: z.string().trim().min(1).max(500)
    .transform(stripQueryAndHash)
    .refine(
      (value) => value.startsWith('/'),
      'pagePath must be an application-relative path',
    ),
  referrer: z.string().trim().max(2048).transform(stripUrlQueryAndHash).optional(),
  source: z.string().trim().min(1).max(30).optional(),
  sessionId: z.string().trim().min(8).max(100),
  durationMs: z.number().int().min(0).max(24 * 60 * 60 * 1000).optional(),
});

export type AnalyticsOverviewInput = z.infer<typeof analyticsOverviewSchema>;
export type AnalyticsPagesInput = z.infer<typeof analyticsPagesSchema>;
export type AnalyticsTrackInput = z.infer<typeof analyticsTrackSchema>;

function stripQueryAndHash(value: string): string {
  return value.split(/[?#]/, 1)[0] || '/';
}

function stripUrlQueryAndHash(value: string): string {
  if (!value) return value;
  try {
    const url = new URL(value);
    url.search = '';
    url.hash = '';
    return url.toString();
  } catch {
    return stripQueryAndHash(value);
  }
}
