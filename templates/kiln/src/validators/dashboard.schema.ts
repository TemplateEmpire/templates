import { z } from 'zod';

export const periodSchema = z.enum(['7d', '30d', '90d']).default('30d');

export const dashboardMetricsSchema = z.object({
  period: periodSchema,
});

export const dashboardChartSchema = z.object({
  period: periodSchema,
});

export const dashboardActivitySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10),
  cursor: z.string().max(100).optional(),
});

export const dashboardSummarySchema = z.object({
  period: periodSchema,
});

export type DashboardMetricsInput = z.infer<typeof dashboardMetricsSchema>;
export type DashboardChartInput = z.infer<typeof dashboardChartSchema>;
export type DashboardActivityInput = z.infer<typeof dashboardActivitySchema>;
export type DashboardSummaryInput = z.infer<typeof dashboardSummarySchema>;
