import { describe, it, expect, beforeEach, vi } from 'vitest';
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

describe('audit service', () => {
  beforeEach(async () => {
    const { db } = await import('@/lib/db');

    // Clear tables
    await db.delete(schema.auditLog);
    await db.delete(schema.users);

    // Insert test user for FK
    await db.insert(schema.users).values({
        id: 'user-1',
        email: 'test@example.com',
        emailVerified: false,
        passwordHash: 'hash',
        name: 'Test User',
        role: 'user',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })

  });

  it('logs an action to the audit_log table', async () => {
    const { logAction } = await import('@/services/audit.service');
    const { db } = await import('@/lib/db');

    await logAction({
      userId: 'user-1',
      action: 'user.login',
      ipAddress: '127.0.0.1',
      userAgent: 'test-agent',
    });

    const rows = await db.select().from(schema.auditLog);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.action).toBe('user.login');
    expect(rows[0]!.userId).toBe('user-1');
    expect(rows[0]!.ipAddress).toBe('127.0.0.1');
  });

  it('stores details as JSON string', async () => {
    const { logAction } = await import('@/services/audit.service');
    const { db } = await import('@/lib/db');

    await logAction({
      userId: 'user-1',
      action: 'user.profile.update',
      entityType: 'user',
      entityId: 'user-1',
      details: { fields: ['name', 'bio'] },
    });

    const rows = await db.select().from(schema.auditLog);
    expect(rows).toHaveLength(1);
    const details = JSON.parse(rows[0]!.details as string);
    expect(details.fields).toEqual(['name', 'bio']);
  });

  it('searches audit entries across action, entity, and IP fields', async () => {
    const { logAction, queryAuditLogs } = await import('@/services/audit.service');

    await logAction({
      userId: 'user-1',
      action: 'api_key.created',
      entityType: 'api_key',
      entityId: 'key-live-123',
      ipAddress: '203.0.113.10',
    });
    await logAction({
      userId: 'user-1',
      action: 'user.login',
      entityType: 'session',
      entityId: 'session-1',
      ipAddress: '198.51.100.10',
    });

    const result = await queryAuditLogs({
      q: 'key-live',
      page: 1,
      limit: 20,
    });

    expect(result.items).toHaveLength(1);
    expect(result.items[0]!.action).toBe('api_key.created');
  });

  it('handles null userId for anonymous actions', async () => {
    const { logAction } = await import('@/services/audit.service');
    const { db } = await import('@/lib/db');

    await logAction({
      action: 'user.register',
      entityType: 'user',
      entityId: 'new-user-1',
    });

    const rows = await db.select().from(schema.auditLog);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.userId).toBeNull();
  });
});
