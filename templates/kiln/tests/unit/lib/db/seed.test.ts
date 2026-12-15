import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';
import { seedDatabase } from '@/lib/db/seed';
import { BILLING_PLAN_CATALOG } from '@/lib/billing/plans';
import type { AppDatabase } from '@/lib/db';

describe('seed', () => {
  let db: AppDatabase;

  beforeEach(async () => {
    delete process.env.SEED_PASSWORD;
    delete process.env.SEED_API_KEY;
    delete process.env.DEMO_MODE;
    delete process.env.WEBHOOK_ENCRYPTION_KEY;
    vi.unstubAllEnvs();
    const client = new PGlite();
    const pgDb = drizzle(client, { schema });
    await migrate(pgDb, { migrationsFolder: './src/lib/db/migrations' });
    db = pgDb as unknown as AppDatabase;
  });

  afterEach(() => {
    delete process.env.SEED_PASSWORD;
    delete process.env.SEED_API_KEY;
    delete process.env.DEMO_MODE;
    delete process.env.WEBHOOK_ENCRYPTION_KEY;
    vi.unstubAllEnvs();
  });

  it('creates admin and demo users', async () => {
    await seedDatabase(db);
    const users = await db.select().from(schema.users);
    expect(users).toHaveLength(2);
    expect(users.find((u) => u.email === 'admin@example.com')).toBeDefined();
    expect(users.find((u) => u.email === 'demo@example.com')).toBeDefined();
  });

  it('sets correct roles', async () => {
    await seedDatabase(db);
    const [admin] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'admin@example.com'))
      .limit(1);
    expect(admin?.role).toBe('admin');
  });

  it('seeds 3 plans (Free, Pro, Business)', async () => {
    await seedDatabase(db);
    const plans = await db.select().from(schema.plans);
    expect(plans).toHaveLength(BILLING_PLAN_CATALOG.length);
    expect(plans.map((p) => p.slug).sort()).toEqual(
      BILLING_PLAN_CATALOG.map((plan) => plan.slug).sort(),
    );

    for (const expected of BILLING_PLAN_CATALOG) {
      const actual = plans.find((plan) => plan.slug === expected.slug);
      expect(actual?.priceMonthlyCents).toBe(expected.priceMonthlyCents);
      expect(actual?.priceAnnualCents).toBe(expected.priceAnnualCents);
      expect(actual?.features).toEqual(expected.features);
      expect(actual?.limits).toEqual(expected.limits);
    }

    expect(plans.find((p) => p.slug === 'pro')?.features).toContain('5 API keys');
    expect(plans.find((p) => p.slug === 'business')?.features).toContain('100 API keys');
    expect(plans.find((p) => p.slug === 'business')?.features).toContain('100 webhooks');
    expect(plans.find((p) => p.slug === 'business')?.features).not.toContain('Unlimited API keys');
    expect(plans.find((p) => p.slug === 'business')?.features).not.toContain('Unlimited webhooks');
  });

  it('seeds active Pro subscriptions for demo and admin users', async () => {
    await seedDatabase(db);
    const subs = await db.select().from(schema.subscriptions);
    expect(subs).toHaveLength(2);
    expect(subs.every((s) => s.status === 'active')).toBe(true);

    const [proPlan] = await db
      .select()
      .from(schema.plans)
      .where(eq(schema.plans.slug, 'pro'))
      .limit(1);
    expect(proPlan).toBeDefined();
    expect(subs.every((s) => s.planId === proPlan!.id)).toBe(true);

    const users = await db
      .select({ id: schema.users.id, email: schema.users.email })
      .from(schema.users);
    const userEmails = users
      .filter((u) => subs.some((s) => s.userId === u.id))
      .map((u) => u.email)
      .sort();
    expect(userEmails).toEqual(['admin@example.com', 'demo@example.com']);
  });

  it('seeds 7 invoices across demo and admin users', async () => {
    await seedDatabase(db);
    const inv = await db.select().from(schema.invoices);
    const proPlan = BILLING_PLAN_CATALOG.find((plan) => plan.slug === 'pro');
    expect(inv).toHaveLength(7);
    expect(inv.every((i) => i.status === 'paid')).toBe(true);
    expect(inv.every((i) => i.amountCents === proPlan?.priceMonthlyCents)).toBe(true);

    const users = await db
      .select({ id: schema.users.id, email: schema.users.email })
      .from(schema.users);
    const adminId = users.find((u) => u.email === 'admin@example.com')?.id;
    const userId = users.find((u) => u.email === 'demo@example.com')?.id;

    expect(adminId).toBeDefined();
    expect(userId).toBeDefined();
    expect(inv.filter((i) => i.userId === adminId).length).toBe(4);
    expect(inv.filter((i) => i.userId === userId).length).toBe(3);
  });

  it('seeds API keys (1 active, 1 revoked)', async () => {
    await seedDatabase(db);
    const keys = await db.select().from(schema.apiKeys);
    expect(keys).toHaveLength(2);
    expect(keys.filter((k) => k.revokedAt === null)).toHaveLength(1);
    expect(keys.filter((k) => k.revokedAt !== null)).toHaveLength(1);
  });

  it('seeds webhook with events and deliveries', async () => {
    await seedDatabase(db);
    const hooks = await db.select().from(schema.webhooks);
    expect(hooks).toHaveLength(1);
    expect(hooks[0]?.active).toBe(false);
    expect(hooks[0]?.url).toBe('https://example.invalid/webhook');

    const events = await db.select().from(schema.webhookEvents);
    expect(events).toHaveLength(5);

    const deliveries = await db.select().from(schema.webhookDeliveries);
    expect(deliveries).toHaveLength(5);
    expect(deliveries.every((d) => d.responseStatus === 200)).toBe(true);
  });

  it('seeds 20+ notifications with mix of read/unread', async () => {
    await seedDatabase(db);
    const notifs = await db.select().from(schema.notifications);
    expect(notifs.length).toBeGreaterThanOrEqual(20);

    const unread = notifs.filter((n) => n.readAt === null);
    const read = notifs.filter((n) => n.readAt !== null);
    expect(unread.length).toBeGreaterThan(0);
    expect(read.length).toBeGreaterThan(0);
  });

  it('seeds notification preferences for 5 types', async () => {
    await seedDatabase(db);
    const prefs = await db.select().from(schema.notificationPreferences);
    expect(prefs).toHaveLength(5);
  });

  it('seeds 50+ audit log entries', async () => {
    await seedDatabase(db);
    const logs = await db.select().from(schema.auditLog);
    expect(logs.length).toBeGreaterThanOrEqual(50);
  });

  it('seeds 500+ analytics events with growth trend', async () => {
    await seedDatabase(db);
    const events = await db.select().from(schema.analyticsEvents);
    expect(events.length).toBeGreaterThanOrEqual(500);

    // Verify growth trend: recent events should outnumber old events
    const midpoint = new Date();
    midpoint.setDate(midpoint.getDate() - 45);
    const older = events.filter((e) => new Date(e.createdAt) < midpoint);
    const newer = events.filter((e) => new Date(e.createdAt) >= midpoint);
    expect(newer.length).toBeGreaterThan(older.length);
  });

  it('refuses production demo seeding with the default password', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    process.env.DEMO_MODE = 'true';

    await expect(seedDatabase(db)).rejects.toThrow(
      'Refusing to seed production with the default demo password',
    );
  });

  it('redacts generated production seed API keys from deterministic local defaults', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    process.env.DEMO_MODE = 'true';
    process.env.SEED_PASSWORD = 'A-strong-demo-password-123!';
    process.env.WEBHOOK_ENCRYPTION_KEY = 'a'.repeat(64);

    await seedDatabase(db);
    const keys = await db.select().from(schema.apiKeys);

    expect(keys.some((key) => key.keyPrefix.startsWith('app_live_demo'))).toBe(false);
  });

  it('still seeds users when canonical plans already exist without active seed users', async () => {
    await db.insert(schema.plans).values(
      BILLING_PLAN_CATALOG.map((plan) => ({
        id: `plan-${plan.slug}`,
        slug: plan.slug,
        name: plan.name,
        priceMonthlyCents: plan.priceMonthlyCents,
        priceAnnualCents: plan.priceAnnualCents,
        features: plan.features,
        limits: plan.limits,
        sortOrder: plan.sortOrder,
        active: true,
        createdAt: new Date().toISOString(),
      })),
    );

    await expect(seedDatabase(db)).resolves.toBeUndefined();

    const plans = await db.select().from(schema.plans);
    const users = await db.select().from(schema.users);
    expect(plans).toHaveLength(BILLING_PLAN_CATALOG.length);
    expect(users.find((u) => u.email === 'admin@example.com')).toBeDefined();
    expect(users.find((u) => u.email === 'demo@example.com')).toBeDefined();
  });

  it('syncs canonical plan prices even when demo users already exist', async () => {
    await seedDatabase(db);

    await db
      .update(schema.plans)
      .set({ priceMonthlyCents: 123, priceAnnualCents: 1230 })
      .where(eq(schema.plans.slug, 'pro'));

    await seedDatabase(db);

    const plans = await db.select().from(schema.plans);
    const proPlan = plans.find((plan) => plan.slug === 'pro');
    const expectedProPlan = BILLING_PLAN_CATALOG.find((plan) => plan.slug === 'pro');
    const users = await db.select().from(schema.users);

    expect(users).toHaveLength(2);
    expect(proPlan?.priceMonthlyCents).toBe(expectedProPlan?.priceMonthlyCents);
    expect(proPlan?.priceAnnualCents).toBe(expectedProPlan?.priceAnnualCents);
  });
});
