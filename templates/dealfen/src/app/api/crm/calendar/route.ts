import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { createCrmActivity, createCrmTask, listCalendar } from '@/services/crm.service';

const isoDateTimeWithOffset = z.string().refine(
  (value) => /(?:Z|[+-]\d{2}:\d{2})$/.test(value) && !Number.isNaN(Date.parse(value)),
  'Use an ISO 8601 datetime with a timezone offset',
);

const calendarSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('activity'),
    type: z.enum(['call', 'email', 'meeting', 'note']),
    title: z.string().min(1).max(180),
    notes: z.string().max(5000).nullable().optional(),
    activityAt: isoDateTimeWithOffset,
    contactId: z.string().nullable().optional(),
    companyId: z.string().nullable().optional(),
    dealId: z.string().nullable().optional(),
    durationMinutes: z.number().int().min(0).max(1440).nullable().optional(),
  }),
  z.object({
    kind: z.literal('task'),
    title: z.string().min(1).max(180),
    dueAt: isoDateTimeWithOffset,
    priority: z.enum(['low', 'normal', 'high']).optional(),
    contactId: z.string().nullable().optional(),
    dealId: z.string().nullable().optional(),
  }),
]);

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    return jsonResponse(await listCalendar(session.userId));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const input = calendarSchema.parse(await request.json());
    if (input.kind === 'activity') {
      return jsonResponse(await createCrmActivity(session.userId, input), 201);
    }
    return jsonResponse(await createCrmTask(session.userId, input), 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
