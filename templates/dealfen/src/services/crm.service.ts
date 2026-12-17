import { and, asc, desc, eq, ilike, or } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { db } from '@/lib/db';
import {
  crmActivities,
  crmCompanies,
  crmContacts,
  crmDeals,
  crmEmailEvents,
  crmEmailTemplates,
  crmPipelines,
  crmPipelineStages,
  crmTasks,
} from '@/lib/db/schema';
import { NotFoundError } from '@/lib/errors';

export interface DealInput {
  title: string;
  valueCents: number;
  companyId?: string | null;
  contactId?: string | null;
  pipelineId: string;
  stageId: string;
  expectedCloseDate?: string | null;
}

export interface PipelineStageInput {
  id?: string;
  name: string;
  position: number;
  probability: number;
}

export async function getCrmDashboard(userId: string) {
  const pipeline = await getDefaultPipeline(userId);
  const [stages, deals, contacts, companies, tasks, activities, templates, emailEvents] = await Promise.all([
    db.select().from(crmPipelineStages).where(eq(crmPipelineStages.pipelineId, pipeline.id)).orderBy(asc(crmPipelineStages.position)),
    db.select().from(crmDeals).where(and(eq(crmDeals.userId, userId), eq(crmDeals.pipelineId, pipeline.id))).orderBy(desc(crmDeals.updatedAt)),
    db.select().from(crmContacts).where(eq(crmContacts.userId, userId)).orderBy(desc(crmContacts.updatedAt)).limit(20),
    db.select().from(crmCompanies).where(eq(crmCompanies.userId, userId)).orderBy(asc(crmCompanies.name)).limit(20),
    db.select().from(crmTasks).where(eq(crmTasks.userId, userId)).orderBy(asc(crmTasks.dueAt)).limit(20),
    db.select().from(crmActivities).where(eq(crmActivities.userId, userId)).orderBy(desc(crmActivities.activityAt)).limit(20),
    db.select().from(crmEmailTemplates).where(eq(crmEmailTemplates.userId, userId)).orderBy(asc(crmEmailTemplates.title)),
    db.select().from(crmEmailEvents).where(eq(crmEmailEvents.userId, userId)).orderBy(desc(crmEmailEvents.sentAt)).limit(20),
  ]);

  const stageSummaries = stages.map((stage) => {
    const stageDeals = deals.filter((deal) => deal.stageId === stage.id && deal.status === 'open');
    const valueCents = stageDeals.reduce((sum, deal) => sum + deal.valueCents, 0);
    return {
      ...stage,
      deals: stageDeals.map((deal) => ({
        ...deal,
        company: companies.find((company) => company.id === deal.companyId) ?? null,
        contact: contacts.find((contact) => contact.id === deal.contactId) ?? null,
      })),
      valueCents,
      weightedCents: Math.round(valueCents * (stage.probability / 100)),
    };
  });

  const openDeals = deals.filter((deal) => deal.status === 'open');
  const wonDeals = deals.filter((deal) => deal.status === 'won');
  const totalPipelineCents = openDeals.reduce((sum, deal) => sum + deal.valueCents, 0);
  const weightedForecastCents = stageSummaries.reduce((sum, stage) => sum + stage.weightedCents, 0);

  return {
    pipeline,
    stages: stageSummaries,
    metrics: {
      totalPipelineCents,
      weightedForecastCents,
      wonRevenueCents: wonDeals.reduce((sum, deal) => sum + deal.valueCents, 0),
      openDeals: openDeals.length,
      conversionRate: deals.length > 0 ? Math.round((wonDeals.length / deals.length) * 100) : 0,
      avgDealSizeCents: openDeals.length > 0 ? Math.round(totalPipelineCents / openDeals.length) : 0,
    },
    contacts,
    companies,
    tasks,
    activities,
    templates,
    emailEvents,
  };
}

export async function listContacts(userId: string, search?: string) {
  const term = search?.trim();
  const where = term
    ? and(
        eq(crmContacts.userId, userId),
        or(
          ilike(crmContacts.firstName, `%${term}%`),
          ilike(crmContacts.lastName, `%${term}%`),
          ilike(crmContacts.email, `%${term}%`),
        ),
      )
    : eq(crmContacts.userId, userId);
  return db.select().from(crmContacts).where(where).orderBy(asc(crmContacts.lastName), asc(crmContacts.firstName));
}

export async function createContact(
  userId: string,
  input: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    role?: string;
    companyId?: string | null;
    tags?: string[];
    notes?: string;
  },
) {
  const now = new Date().toISOString();
  const [contact] = await db
    .insert(crmContacts)
    .values({
      id: uuidv4(),
      userId,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email: input.email.trim(),
      phone: input.phone?.trim(),
      role: input.role?.trim(),
      companyId: input.companyId,
      tags: input.tags ?? [],
      notes: input.notes?.trim(),
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  return contact;
}

export async function updateContact(
  userId: string,
  contactId: string,
  input: Partial<{
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
    role: string | null;
    companyId: string | null;
    tags: string[];
    notes: string | null;
  }>,
) {
  const updates: Partial<typeof crmContacts.$inferInsert> = {
    updatedAt: new Date().toISOString(),
  };
  if (input.firstName !== undefined) updates.firstName = input.firstName.trim();
  if (input.lastName !== undefined) updates.lastName = input.lastName.trim();
  if (input.email !== undefined) updates.email = input.email.trim();
  if (input.phone !== undefined) updates.phone = input.phone?.trim() || null;
  if (input.role !== undefined) updates.role = input.role?.trim() || null;
  if (input.companyId !== undefined) updates.companyId = input.companyId;
  if (input.tags !== undefined) updates.tags = input.tags;
  if (input.notes !== undefined) updates.notes = input.notes?.trim() || null;

  const [contact] = await db
    .update(crmContacts)
    .set(updates)
    .where(and(eq(crmContacts.id, contactId), eq(crmContacts.userId, userId)))
    .returning();
  if (!contact) throw new NotFoundError('CRM contact', contactId);
  return contact;
}

export async function listCompanies(userId: string) {
  return db.select().from(crmCompanies).where(eq(crmCompanies.userId, userId)).orderBy(asc(crmCompanies.name));
}

export async function createCompany(userId: string, input: { name: string; domain?: string; industry?: string; notes?: string }) {
  const now = new Date().toISOString();
  const [company] = await db
    .insert(crmCompanies)
    .values({
      id: uuidv4(),
      userId,
      name: input.name.trim(),
      domain: input.domain?.trim(),
      industry: input.industry?.trim(),
      notes: input.notes?.trim(),
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  return company;
}

export async function createDeal(userId: string, input: DealInput) {
  const now = new Date().toISOString();
  const [deal] = await db
    .insert(crmDeals)
    .values({
      id: uuidv4(),
      userId,
      title: input.title.trim(),
      valueCents: input.valueCents,
      companyId: input.companyId,
      contactId: input.contactId,
      pipelineId: input.pipelineId,
      stageId: input.stageId,
      expectedCloseDate: input.expectedCloseDate,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  return deal;
}

export async function updateDeal(
  userId: string,
  dealId: string,
  input: Partial<DealInput> & { status?: 'open' | 'won' | 'lost'; lostReason?: string | null },
) {
  const [deal] = await db
    .update(crmDeals)
    .set({
      title: input.title?.trim(),
      valueCents: input.valueCents,
      companyId: input.companyId,
      contactId: input.contactId,
      pipelineId: input.pipelineId,
      stageId: input.stageId,
      expectedCloseDate: input.expectedCloseDate,
      status: input.status,
      lostReason: input.lostReason,
      updatedAt: new Date().toISOString(),
    })
    .where(and(eq(crmDeals.id, dealId), eq(crmDeals.userId, userId)))
    .returning();

  if (!deal) throw new NotFoundError('Deal', dealId);
  return deal;
}

export async function getContactDetail(userId: string, contactId: string) {
  const [contact] = await db.select().from(crmContacts)
    .where(and(eq(crmContacts.id, contactId), eq(crmContacts.userId, userId)))
    .limit(1);
  if (!contact) throw new NotFoundError('CRM contact', contactId);

  const [company, deals, activities, tasks, emailEvents] = await Promise.all([
    contact.companyId
      ? db.select().from(crmCompanies)
        .where(and(eq(crmCompanies.id, contact.companyId), eq(crmCompanies.userId, userId)))
        .limit(1)
        .then((rows) => rows[0] ?? null)
      : Promise.resolve(null),
    db.select().from(crmDeals)
      .where(and(eq(crmDeals.contactId, contactId), eq(crmDeals.userId, userId)))
      .orderBy(desc(crmDeals.updatedAt)),
    db.select().from(crmActivities)
      .where(and(eq(crmActivities.contactId, contactId), eq(crmActivities.userId, userId)))
      .orderBy(desc(crmActivities.activityAt)),
    db.select().from(crmTasks)
      .where(and(eq(crmTasks.contactId, contactId), eq(crmTasks.userId, userId)))
      .orderBy(asc(crmTasks.dueAt)),
    db.select().from(crmEmailEvents)
      .where(and(eq(crmEmailEvents.contactId, contactId), eq(crmEmailEvents.userId, userId)))
      .orderBy(desc(crmEmailEvents.sentAt)),
  ]);

  return { contact, company, deals, activities, tasks, emailEvents };
}

export async function getDealDetail(userId: string, dealId: string) {
  const [deal] = await db.select().from(crmDeals)
    .where(and(eq(crmDeals.id, dealId), eq(crmDeals.userId, userId)))
    .limit(1);
  if (!deal) throw new NotFoundError('CRM deal', dealId);

  const [company, contact, pipeline, stage, activities, tasks, emailEvents] = await Promise.all([
    deal.companyId
      ? db.select().from(crmCompanies)
        .where(and(eq(crmCompanies.id, deal.companyId), eq(crmCompanies.userId, userId)))
        .limit(1)
        .then((rows) => rows[0] ?? null)
      : Promise.resolve(null),
    deal.contactId
      ? db.select().from(crmContacts)
        .where(and(eq(crmContacts.id, deal.contactId), eq(crmContacts.userId, userId)))
        .limit(1)
        .then((rows) => rows[0] ?? null)
      : Promise.resolve(null),
    db.select().from(crmPipelines)
      .where(and(eq(crmPipelines.id, deal.pipelineId), eq(crmPipelines.userId, userId)))
      .limit(1)
      .then((rows) => rows[0] ?? null),
    db.select().from(crmPipelineStages)
      .where(eq(crmPipelineStages.id, deal.stageId))
      .limit(1)
      .then((rows) => rows[0] ?? null),
    db.select().from(crmActivities)
      .where(and(eq(crmActivities.dealId, dealId), eq(crmActivities.userId, userId)))
      .orderBy(desc(crmActivities.activityAt)),
    db.select().from(crmTasks)
      .where(and(eq(crmTasks.dealId, dealId), eq(crmTasks.userId, userId)))
      .orderBy(asc(crmTasks.dueAt)),
    db.select().from(crmEmailEvents)
      .where(and(eq(crmEmailEvents.dealId, dealId), eq(crmEmailEvents.userId, userId)))
      .orderBy(desc(crmEmailEvents.sentAt)),
  ]);

  return { deal, company, contact, pipeline, stage, activities, tasks, emailEvents };
}

export async function updatePipelineStages(userId: string, pipelineId: string, stages: PipelineStageInput[]) {
  const [pipeline] = await db.select({ id: crmPipelines.id }).from(crmPipelines)
    .where(and(eq(crmPipelines.id, pipelineId), eq(crmPipelines.userId, userId)))
    .limit(1);
  if (!pipeline) throw new NotFoundError('CRM pipeline', pipelineId);

  const now = new Date().toISOString();
  const existing = await db.select().from(crmPipelineStages).where(eq(crmPipelineStages.pipelineId, pipelineId));
  const nextIds = new Set(stages.flatMap((stage) => (stage.id ? [stage.id] : [])));

  await db.transaction(async (tx) => {
    for (const stage of existing) {
      if (!nextIds.has(stage.id)) await tx.delete(crmPipelineStages).where(eq(crmPipelineStages.id, stage.id));
    }
    for (const stage of stages) {
      const values = {
        name: stage.name.trim(),
        position: stage.position,
        probability: stage.probability,
        updatedAt: now,
      };
      if (stage.id) {
        await tx.update(crmPipelineStages)
          .set(values)
          .where(and(eq(crmPipelineStages.id, stage.id), eq(crmPipelineStages.pipelineId, pipelineId)));
      } else {
        await tx.insert(crmPipelineStages).values({ id: uuidv4(), pipelineId, createdAt: now, ...values });
      }
    }
  });

  return db.select().from(crmPipelineStages).where(eq(crmPipelineStages.pipelineId, pipelineId)).orderBy(asc(crmPipelineStages.position));
}

export async function listCalendar(userId: string) {
  const [tasks, activities, contacts, deals] = await Promise.all([
    db.select().from(crmTasks).where(eq(crmTasks.userId, userId)).orderBy(asc(crmTasks.dueAt)),
    db.select().from(crmActivities).where(eq(crmActivities.userId, userId)).orderBy(desc(crmActivities.activityAt)).limit(50),
    db
      .select({
        id: crmContacts.id,
        firstName: crmContacts.firstName,
        lastName: crmContacts.lastName,
      })
      .from(crmContacts)
      .where(eq(crmContacts.userId, userId))
      .orderBy(asc(crmContacts.lastName), asc(crmContacts.firstName)),
    db.select({ id: crmDeals.id, title: crmDeals.title }).from(crmDeals).where(eq(crmDeals.userId, userId)).orderBy(desc(crmDeals.updatedAt)),
  ]);
  const contactById = new Map(contacts.map((contact) => [contact.id, contact]));
  const dealById = new Map(deals.map((deal) => [deal.id, deal]));
  return {
    tasks,
    activities: activities.map((activity) => ({
      ...activity,
      contact: (activity.contactId && contactById.get(activity.contactId)) || null,
      deal: (activity.dealId && dealById.get(activity.dealId)) || null,
    })),
    contacts,
    deals,
  };
}

export async function createCrmActivity(
  userId: string,
  input: {
    type: string;
    title: string;
    notes?: string | null;
    activityAt: string;
    contactId?: string | null;
    companyId?: string | null;
    dealId?: string | null;
    durationMinutes?: number | null;
  },
) {
  const now = new Date().toISOString();
  const [activity] = await db
    .insert(crmActivities)
    .values({
      id: uuidv4(),
      userId,
      type: input.type,
      title: input.title.trim(),
      notes: input.notes?.trim() || null,
      activityAt: input.activityAt,
      contactId: input.contactId ?? null,
      companyId: input.companyId ?? null,
      dealId: input.dealId ?? null,
      durationMinutes: input.durationMinutes ?? null,
      createdAt: now,
    })
    .returning();
  return activity;
}

export async function createCrmTask(
  userId: string,
  input: {
    title: string;
    dueAt: string;
    priority?: string;
    contactId?: string | null;
    dealId?: string | null;
  },
) {
  const now = new Date().toISOString();
  const [task] = await db
    .insert(crmTasks)
    .values({
      id: uuidv4(),
      userId,
      title: input.title.trim(),
      dueAt: input.dueAt,
      priority: input.priority ?? 'normal',
      status: 'open',
      contactId: input.contactId ?? null,
      dealId: input.dealId ?? null,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  return task;
}

export async function updateCrmTaskStatus(userId: string, taskId: string, status: 'open' | 'done') {
  const [task] = await db
    .update(crmTasks)
    .set({ status, updatedAt: new Date().toISOString() })
    .where(and(eq(crmTasks.id, taskId), eq(crmTasks.userId, userId)))
    .returning();
  if (!task) throw new NotFoundError('CRM task', taskId);
  return task;
}

export async function listReports(userId: string) {
  const dashboard = await getCrmDashboard(userId);
  const byStage = dashboard.stages.map((stage) => ({
    id: stage.id,
    name: stage.name,
    dealCount: stage.deals.length,
    valueCents: stage.valueCents,
    weightedCents: stage.weightedCents,
    probability: stage.probability,
  }));
  const activityCounts = dashboard.activities.reduce<Record<string, number>>((acc, activity) => {
    acc[activity.type] = (acc[activity.type] ?? 0) + 1;
    return acc;
  }, {});
  return {
    metrics: dashboard.metrics,
    byStage,
    activityCounts,
    forecast: dashboard.stages.reduce((sum, stage) => sum + stage.weightedCents, 0),
  };
}

export async function exportReportsCsv(userId: string) {
  const report = await listReports(userId);
  const metricRows = [
    ['section', 'label', 'value'].join(','),
    ['metrics', 'open_pipeline_cents', report.metrics.totalPipelineCents].map((value) => csvCell(String(value))).join(','),
    ['metrics', 'weighted_forecast_cents', report.metrics.weightedForecastCents].map((value) => csvCell(String(value))).join(','),
    ['metrics', 'won_revenue_cents', report.metrics.wonRevenueCents].map((value) => csvCell(String(value))).join(','),
    ['metrics', 'open_deals', report.metrics.openDeals].map((value) => csvCell(String(value))).join(','),
    ['metrics', 'conversion_rate', report.metrics.conversionRate].map((value) => csvCell(String(value))).join(','),
    ['metrics', 'avg_deal_size_cents', report.metrics.avgDealSizeCents].map((value) => csvCell(String(value))).join(','),
    ['metrics', 'forecast_cents', report.forecast].map((value) => csvCell(String(value))).join(','),
    ...report.byStage.map((stage) => [
      'stage',
      stage.name,
      `deals=${stage.dealCount}; gross_cents=${stage.valueCents}; weighted_cents=${stage.weightedCents}; probability=${stage.probability}`,
    ].map((value) => csvCell(String(value))).join(',')),
    ...Object.entries(report.activityCounts).map(([type, count]) => [
      'activity',
      type,
      count,
    ].map((value) => csvCell(String(value))).join(',')),
  ];
  return metricRows.join('\n');
}

export async function exportContactsCsv(userId: string) {
  const contacts = await listContacts(userId);
  const rows = [
    ['first_name', 'last_name', 'email', 'phone', 'role', 'tags'].join(','),
    ...contacts.map((contact) => [
      contact.firstName,
      contact.lastName,
      contact.email,
      contact.phone ?? '',
      contact.role ?? '',
      contact.tags.join('|'),
    ].map(csvCell).join(',')),
  ];
  return rows.join('\n');
}

async function getDefaultPipeline(userId: string) {
  const [pipeline] = await db
    .select()
    .from(crmPipelines)
    .where(eq(crmPipelines.userId, userId))
    .orderBy(desc(crmPipelines.isDefault), asc(crmPipelines.createdAt))
    .limit(1);
  if (pipeline) return pipeline;

  const now = new Date().toISOString();
  const pipelineId = uuidv4();
  const [created] = await db
    .insert(crmPipelines)
    .values({
      id: pipelineId,
      userId,
      name: 'New business',
      isDefault: true,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!created) throw new NotFoundError('Pipeline', 'default');

  await db.insert(crmPipelineStages).values([
    { id: uuidv4(), pipelineId, name: 'Qualified', position: 1, probability: 20, createdAt: now, updatedAt: now },
    { id: uuidv4(), pipelineId, name: 'Discovery', position: 2, probability: 35, createdAt: now, updatedAt: now },
    { id: uuidv4(), pipelineId, name: 'Proposal', position: 3, probability: 60, createdAt: now, updatedAt: now },
    { id: uuidv4(), pipelineId, name: 'Negotiation', position: 4, probability: 80, createdAt: now, updatedAt: now },
    { id: uuidv4(), pipelineId, name: 'Closed', position: 5, probability: 100, createdAt: now, updatedAt: now },
  ]);

  return created;
}

function csvCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}
