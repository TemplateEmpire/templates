/**
 * Phase 4 B7 - settings service unit tests.
 *
 * Covers list-with-mask, get/set round-trip, audit-log emission, cache
 * invalidation, type-validation rejection, and not-found surface.
 */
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

interface SettingFixture {
  key: string;
  value: unknown;
  category: string;
  label: string;
  description?: string;
  type: 'string' | 'number' | 'boolean' | 'json' | 'select';
  metadata?: Record<string, unknown>;
  isSecret?: boolean;
}

const FIXTURES: SettingFixture[] = [
  {
    key: 'general.platform_name',
    value: 'Nexus',
    category: 'general',
    label: 'Platform name',
    type: 'string',
    metadata: { maxLength: 64 },
  },
  {
    key: 'security.password_min_length',
    value: 12,
    category: 'security',
    label: 'Password minimum length',
    type: 'number',
    metadata: { min: 8, max: 128 },
  },
  {
    key: 'security.require_strong_password',
    value: true,
    category: 'security',
    label: 'Require strong passwords',
    type: 'boolean',
  },
  {
    key: 'integrations.webhook_signing_secret',
    value: 'whsec_top_secret',
    category: 'integrations',
    label: 'Webhook signing secret',
    type: 'string',
    isSecret: true,
  },
];

async function seed(): Promise<void> {
  const { db } = await import('@/lib/db');
  const now = new Date().toISOString();
  await db.delete(schema.auditLog);
  await db.delete(schema.systemSettings);
  await db.delete(schema.users);

  await db.insert(schema.users).values({
    id: 'admin-1',
    email: 'admin@example.com',
    emailVerified: true,
    passwordHash: 'hash',
    name: 'Admin',
    role: 'admin',
    createdAt: now,
    updatedAt: now,
  });

  for (const f of FIXTURES) {
    await db.insert(schema.systemSettings).values({
      key: f.key,
      value: f.value as never,
      category: f.category,
      label: f.label,
      description: f.description ?? null,
      type: f.type,
      metadata: f.metadata ?? {},
      isSecret: f.isSecret ?? false,
      updatedAt: now,
      updatedBy: 'admin-1',
    });
  }
}

describe('settings service', () => {
  beforeEach(async () => {
    const { clearSettingsCache } = await import('@/services/settings.service');
    clearSettingsCache();
    await seed();
  });

  it('lists all settings and masks secret values', async () => {
    const { listSettings } = await import('@/services/settings.service');
    const items = await listSettings();
    expect(items).toHaveLength(FIXTURES.length);
    const secret = items.find((i) => i.key === 'integrations.webhook_signing_secret')!;
    expect(secret.value).toBe('***');
    const platform = items.find((i) => i.key === 'general.platform_name')!;
    expect(platform.value).toBe('Nexus');
  });

  it('filters by category', async () => {
    const { listSettings } = await import('@/services/settings.service');
    const items = await listSettings('security');
    expect(items.every((i) => i.category === 'security')).toBe(true);
    expect(items.length).toBeGreaterThan(0);
  });

  it('round-trips set + get and reflects the new value on next read', async () => {
    const { getSetting, setSetting } = await import('@/services/settings.service');
    await setSetting('general.platform_name', 'Renamed Platform', 'admin-1');
    const value = await getSetting<string>('general.platform_name');
    expect(value).toBe('Renamed Platform');
  });

  it('writes a setting.updated audit row with masked secret', async () => {
    const { setSetting } = await import('@/services/settings.service');
    const { db } = await import('@/lib/db');

    await setSetting(
      'integrations.webhook_signing_secret',
      'whsec_brand_new',
      'admin-1',
    );

    const rows = await db.select().from(schema.auditLog);
    const setUpdated = rows.find((r) => r.action === 'setting.updated');
    expect(setUpdated).toBeDefined();
    const details = JSON.parse(setUpdated!.details as string) as {
      key: string;
      from: unknown;
      to: unknown;
    };
    expect(details.key).toBe('integrations.webhook_signing_secret');
    expect(details.from).toBe('***');
    expect(details.to).toBe('***');
  });

  it('rejects a value of the wrong type', async () => {
    const { setSetting } = await import('@/services/settings.service');
    const { ValidationError } = await import('@/lib/errors');
    try {
      await setSetting('security.password_min_length', 'not-a-number', 'admin-1');
      throw new Error('expected to reject');
    } catch (err) {
      expect(err).toBeInstanceOf(ValidationError);
      const details = (err as InstanceType<typeof ValidationError>).details ?? [];
      expect(details[0]?.message).toMatch(/finite number/i);
    }
    try {
      await setSetting('security.require_strong_password', 'yes', 'admin-1');
      throw new Error('expected to reject');
    } catch (err) {
      expect(err).toBeInstanceOf(ValidationError);
      const details = (err as InstanceType<typeof ValidationError>).details ?? [];
      expect(details[0]?.message).toMatch(/boolean/i);
    }
  });

  it('enforces metadata.min/max bounds on number settings', async () => {
    const { setSetting } = await import('@/services/settings.service');
    const { ValidationError } = await import('@/lib/errors');
    try {
      await setSetting('security.password_min_length', 1, 'admin-1');
      throw new Error('expected to reject');
    } catch (err) {
      expect(err).toBeInstanceOf(ValidationError);
      expect(
        ((err as InstanceType<typeof ValidationError>).details ?? [])[0]?.message,
      ).toMatch(/at least 8/i);
    }
    try {
      await setSetting('security.password_min_length', 99999, 'admin-1');
      throw new Error('expected to reject');
    } catch (err) {
      expect(err).toBeInstanceOf(ValidationError);
      expect(
        ((err as InstanceType<typeof ValidationError>).details ?? [])[0]?.message,
      ).toMatch(/at most 128/i);
    }
  });

  it('throws NotFoundError when the key is unknown', async () => {
    const { setSetting } = await import('@/services/settings.service');
    await expect(setSetting('does.not.exist', 'value', 'admin-1')).rejects.toThrow(
      /not found/i,
    );
  });

  it('clears cache on write so a stale read does not leak the previous value', async () => {
    const { listSettings, setSetting } = await import('@/services/settings.service');
    // Prime the cache.
    const before = await listSettings();
    expect(before.find((i) => i.key === 'general.platform_name')!.value).toBe('Nexus');
    // Mutate.
    await setSetting('general.platform_name', 'Cache-Buster', 'admin-1');
    const after = await listSettings();
    expect(after.find((i) => i.key === 'general.platform_name')!.value).toBe(
      'Cache-Buster',
    );
  });
});

