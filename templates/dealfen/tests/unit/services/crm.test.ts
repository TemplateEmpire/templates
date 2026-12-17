import { beforeEach, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const schemaMod = await import('@/lib/db/schema');

  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, { migrationsFolder: './src/lib/db/migrations' });

  return { db: testDb };
});

import { db } from '@/lib/db';

const now = '2026-05-12T10:00:00.000Z';

async function seedCrm() {
  await db.insert(schema.users).values({
    id: 'user-1',
    email: 'crm@example.com',
    emailVerified: true,
    passwordHash: 'hash',
    name: 'CRM User',
    role: 'user',
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.crmCompanies).values({
    id: 'company-1',
    userId: 'user-1',
    name: 'Acme Ltd',
    domain: 'acme.example',
    industry: 'SaaS',
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.crmContacts).values({
    id: 'contact-1',
    userId: 'user-1',
    companyId: 'company-1',
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
    phone: '+44 20 0000 0000',
    role: 'Buyer',
    tags: ['priority'],
    notes: 'Prefers concise follow-ups.',
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.crmPipelines).values({
    id: 'pipeline-1',
    userId: 'user-1',
    name: 'Enterprise sales',
    isDefault: true,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.crmPipelineStages).values([
    { id: 'stage-1', pipelineId: 'pipeline-1', name: 'Qualified', position: 1, probability: 20, createdAt: now, updatedAt: now },
    { id: 'stage-2', pipelineId: 'pipeline-1', name: 'Proposal', position: 2, probability: 60, createdAt: now, updatedAt: now },
  ]);
  await db.insert(schema.crmDeals).values({
    id: 'deal-1',
    userId: 'user-1',
    companyId: 'company-1',
    contactId: 'contact-1',
    pipelineId: 'pipeline-1',
    stageId: 'stage-1',
    title: 'Acme rollout',
    valueCents: 1250000,
    expectedCloseDate: '2026-06-01T00:00:00.000Z',
    status: 'open',
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.crmActivities).values({
    id: 'activity-1',
    userId: 'user-1',
    contactId: 'contact-1',
    companyId: 'company-1',
    dealId: 'deal-1',
    type: 'call',
    title: 'Discovery call',
    notes: 'Budget confirmed.',
    activityAt: now,
    durationMinutes: 30,
    createdAt: now,
  });
  await db.insert(schema.crmTasks).values({
    id: 'task-1',
    userId: 'user-1',
    contactId: 'contact-1',
    dealId: 'deal-1',
    title: 'Send proposal',
    dueAt: '2026-05-13T10:00:00.000Z',
    status: 'open',
    priority: 'high',
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.crmEmailEvents).values({
    id: 'email-1',
    userId: 'user-1',
    contactId: 'contact-1',
    dealId: 'deal-1',
    subject: 'Proposal next steps',
    status: 'opened',
    sentAt: now,
    openedAt: now,
  });
}

describe('crm service', () => {
  beforeEach(async () => {
    await db.delete(schema.crmEmailEvents);
    await db.delete(schema.crmTasks);
    await db.delete(schema.crmActivities);
    await db.delete(schema.crmDeals);
    await db.delete(schema.crmPipelineStages);
    await db.delete(schema.crmPipelines);
    await db.delete(schema.crmContacts);
    await db.delete(schema.crmCompanies);
    await db.delete(schema.users);
    await seedCrm();
  });

  it('returns contact detail with company, deals, activity, tasks, and email history', async () => {
    const { getContactDetail } = await import('@/services/crm.service');

    const detail = await getContactDetail('user-1', 'contact-1');

    expect(detail.contact.email).toBe('ada@example.com');
    expect(detail.company?.name).toBe('Acme Ltd');
    expect(detail.deals.map((deal) => deal.title)).toEqual(['Acme rollout']);
    expect(detail.activities.map((activity) => activity.title)).toEqual(['Discovery call']);
    expect(detail.tasks.map((task) => task.title)).toEqual(['Send proposal']);
    expect(detail.emailEvents.map((event) => event.subject)).toEqual(['Proposal next steps']);
  });

  it('returns deal detail with pipeline context and full history', async () => {
    const { getDealDetail } = await import('@/services/crm.service');

    const detail = await getDealDetail('user-1', 'deal-1');

    expect(detail.deal.title).toBe('Acme rollout');
    expect(detail.stage?.name).toBe('Qualified');
    expect(detail.pipeline?.name).toBe('Enterprise sales');
    expect(detail.contact?.firstName).toBe('Ada');
    expect(detail.company?.name).toBe('Acme Ltd');
    expect(detail.activities).toHaveLength(1);
    expect(detail.tasks).toHaveLength(1);
    expect(detail.emailEvents).toHaveLength(1);
  });

  it('updates owned pipeline stage configuration', async () => {
    const { updatePipelineStages } = await import('@/services/crm.service');

    const stages = await updatePipelineStages('user-1', 'pipeline-1', [
      { id: 'stage-1', name: 'Discovery', position: 1, probability: 30 },
      { name: 'Legal review', position: 2, probability: 75 },
    ]);

    expect(stages.map((stage) => [stage.name, stage.position, stage.probability])).toEqual([
      ['Discovery', 1, 30],
      ['Legal review', 2, 75],
    ]);

    const persisted = await db.select().from(schema.crmPipelineStages).where(eq(schema.crmPipelineStages.pipelineId, 'pipeline-1'));
    expect(persisted).toHaveLength(2);
  });

  it('returns slim calendar selectors for linked activity forms', async () => {
    const { listCalendar } = await import('@/services/crm.service');

    const calendar = await listCalendar('user-1');

    expect(calendar.tasks).toHaveLength(1);
    expect(calendar.activities).toHaveLength(1);
    expect(calendar.deals).toEqual([{ id: 'deal-1', title: 'Acme rollout' }]);
    expect(calendar.contacts).toEqual([
      { id: 'contact-1', firstName: 'Ada', lastName: 'Lovelace' },
    ]);
    expect('email' in calendar.contacts[0]!).toBe(false);
    expect('notes' in calendar.contacts[0]!).toBe(false);
  });
});
