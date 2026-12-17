import { z } from 'zod';

export const periodSchema = z.enum(['7d', '30d', '90d']).default('30d');

export const analyticsOverviewSchema = z.object({
  period: periodSchema,
  start: z.string().datetime().optional(),
  end: z.string().datetime().optional(),
});

export const analyticsSourcesSchema = z.object({
  period: periodSchema,
});

export const analyticsPagesSchema = z.object({
  period: periodSchema,
  sort: z.enum(['views', 'visitors', 'avgTime']).default('views'),
  order: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const analyticsExportSchema = z.object({
  period: periodSchema,
});

export type AnalyticsOverviewInput = z.infer<typeof analyticsOverviewSchema>;
export type AnalyticsPagesInput = z.infer<typeof analyticsPagesSchema>;
