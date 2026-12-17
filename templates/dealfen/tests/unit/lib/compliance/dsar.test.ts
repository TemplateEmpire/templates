// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';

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
import * as schema from '@/lib/db/schema';
import { collectUserData } from '@/lib/compliance/dsar';

describe('collectUserData (DSAR)', () => {
  it('returns the export envelope shape with empty arrays for tables the user has no rows in', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-empty',
      email: 'empty@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Empty',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });

    const data = await collectUserData('user-empty');
    expect(data.schemaVersion).toBe(1);
    expect(data.source).toBe('dealfen');
    expect(typeof data.exportedAt).toBe('string');
    expect(data.tables.users).toHaveLength(1);
    expect(data.tables.sessions).toEqual([]);
    expect(data.tables.crmCompanies).toEqual([]);
    expect(data.tables.crmDeals).toEqual([]);
  });

  it('strips secrets (passwordHash, tokenHash, keyHash) from the export', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-secret',
      email: 'secret@example.com',
      emailVerified: true,
      passwordHash: 'super-secret-hash',
      name: 'Secret',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.sessions).values({
      id: 'sess-1',
      userId: 'user-secret',
      tokenHash: 'super-secret-token-hash',
      expiresAt: new Date(Date.now() + 86400000).toISOString(),
      createdAt: now,
    });
    await db.insert(schema.apiKeys).values({
      id: 'key-1',
      userId: 'user-secret',
      name: 'Test key',
      keyPrefix: 'app_live_abc',
      keyHash: 'super-secret-key-hash',
      createdAt: now,
    });

    const data = await collectUserData('user-secret');
    expect(JSON.stringify(data)).not.toContain('super-secret-hash');
    expect(JSON.stringify(data)).not.toContain('super-secret-token-hash');
    expect(JSON.stringify(data)).not.toContain('super-secret-key-hash');
    // But identifying metadata IS present so the user can prove they had the row.
    expect(data.tables.apiKeys[0]).toMatchObject({ name: 'Test key', keyPrefix: 'app_live_abc' });
  });

  it('includes webhookEvents and webhookDeliveries scoped to the user via webhook-id join', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-hooks',
      email: 'hooks@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Hooks',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    // user-other has their own webhook + delivery — must NOT appear in user-hooks' export.
    await db.insert(schema.users).values({
      id: 'user-other',
      email: 'other@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Other',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.webhooks).values([
      {
        id: 'wh-hooks',
        userId: 'user-hooks',
        url: 'https://hooks.example/webhook',
        encryptedSecret: 'encrypted-blob',
        active: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'wh-other',
        userId: 'user-other',
        url: 'https://other.example/webhook',
        encryptedSecret: 'encrypted-blob',
        active: true,
        createdAt: now,
        updatedAt: now,
      },
    ]);
    await db.insert(schema.webhookEvents).values([
      { webhookId: 'wh-hooks', eventType: 'user.created' },
      { webhookId: 'wh-hooks', eventType: 'user.updated' },
      { webhookId: 'wh-other', eventType: 'user.created' },
    ]);
    await db.insert(schema.webhookDeliveries).values([
      {
        id: 'dlv-1',
        webhookId: 'wh-hooks',
        eventType: 'user.created',
        payload: '{}',
        responseStatus: 200,
        responseBody: 'ok',
        deliveredAt: now,
      },
      {
        id: 'dlv-2',
        webhookId: 'wh-other',
        eventType: 'user.created',
        payload: '{}',
        responseStatus: 200,
        responseBody: 'ok',
        deliveredAt: now,
      },
    ]);

    const data = await collectUserData('user-hooks');
    expect(data.tables.webhooks).toHaveLength(1);
    expect(data.tables.webhookEvents).toHaveLength(2);
    expect(data.tables.webhookDeliveries).toHaveLength(1);
    expect((data.tables.webhookDeliveries[0] as { id: string }).id).toBe('dlv-1');
  });

  it('returns empty webhook child arrays when the user has no webhooks (no SQL with empty IN ())', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-no-hooks',
      email: 'nohooks@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'NoHooks',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    const data = await collectUserData('user-no-hooks');
    expect(data.tables.webhooks).toEqual([]);
    expect(data.tables.webhookEvents).toEqual([]);
    expect(data.tables.webhookDeliveries).toEqual([]);
  });

  it('includes Dealfen CRM rows owned by the user', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'crm-user',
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
      userId: 'crm-user',
      name: 'Acme Ltd',
      domain: 'acme.example',
      industry: 'SaaS',
      notes: 'Qualified account',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.crmContacts).values({
      id: 'contact-1',
      userId: 'crm-user',
      companyId: 'company-1',
      firstName: 'Ada',
      lastName: 'Buyer',
      email: 'ada@acme.example',
      phone: '+441234567890',
      role: 'CTO',
      tags: ['decision-maker'],
      notes: 'Wants rollout plan',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.crmPipelines).values({
      id: 'pipeline-1',
      userId: 'crm-user',
      name: 'Sales pipeline',
      isDefault: true,
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.crmPipelineStages).values({
      id: 'stage-1',
      pipelineId: 'pipeline-1',
      name: 'Discovery',
      position: 0,
      probability: 25,
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.crmDeals).values({
      id: 'deal-1',
      userId: 'crm-user',
      companyId: 'company-1',
      contactId: 'contact-1',
      pipelineId: 'pipeline-1',
      stageId: 'stage-1',
      title: 'Acme rollout',
      valueCents: 120000,
      currency: 'usd',
      status: 'open',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.crmActivities).values({
      id: 'activity-1',
      userId: 'crm-user',
      contactId: 'contact-1',
      companyId: 'company-1',
      dealId: 'deal-1',
      type: 'call',
      title: 'Discovery call',
      notes: 'Covered timeline.',
      activityAt: now,
      durationMinutes: 30,
      createdAt: now,
    });
    await db.insert(schema.crmTasks).values({
      id: 'task-1',
      userId: 'crm-user',
      contactId: 'contact-1',
      dealId: 'deal-1',
      title: 'Send proposal',
      dueAt: now,
      status: 'open',
      priority: 'high',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.crmEmailTemplates).values({
      id: 'template-1',
      userId: 'crm-user',
      title: 'Follow-up',
      subject: 'Next steps',
      body: 'Thanks for your time.',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.crmEmailEvents).values({
      id: 'email-event-1',
      userId: 'crm-user',
      contactId: 'contact-1',
      dealId: 'deal-1',
      templateId: 'template-1',
      subject: 'Next steps',
      status: 'sent',
      sentAt: now,
    });

    const data = await collectUserData('crm-user');
    expect(data.tables.crmCompanies).toHaveLength(1);
    expect(data.tables.crmContacts).toHaveLength(1);
    expect(data.tables.crmPipelines).toHaveLength(1);
    expect(data.tables.crmPipelineStages).toHaveLength(1);
    expect(data.tables.crmDeals).toHaveLength(1);
    expect(data.tables.crmActivities).toHaveLength(1);
    expect(data.tables.crmTasks).toHaveLength(1);
    expect(data.tables.crmEmailTemplates).toHaveLength(1);
    expect(data.tables.crmEmailEvents).toHaveLength(1);
  });

  it('only returns rows for the requested user (isolation)', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values([
      {
        id: 'alice',
        email: 'alice@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Alice',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'bob',
        email: 'bob@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Bob',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
    ]);
    await db.insert(schema.sessions).values([
      { id: 's-alice', userId: 'alice', tokenHash: 'a', expiresAt: new Date(Date.now() + 86400000).toISOString(), createdAt: now },
      { id: 's-bob', userId: 'bob', tokenHash: 'b', expiresAt: new Date(Date.now() + 86400000).toISOString(), createdAt: now },
    ]);

    const aliceExport = await collectUserData('alice');
    expect(aliceExport.tables.users).toHaveLength(1);
    expect((aliceExport.tables.users[0] as { id: string }).id).toBe('alice');
    expect(aliceExport.tables.sessions).toHaveLength(1);
    expect((aliceExport.tables.sessions[0] as { id: string }).id).toBe('s-alice');
  });
});
