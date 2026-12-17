import { describe, it, expect, beforeEach } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';
import { seedDatabase } from '@/lib/db/seed';
import type { AppDatabase } from '@/lib/db';

describe('seed', () => {
  let db: AppDatabase;

  beforeEach(async () => {
    const client = new PGlite();
    const pgDb = drizzle(client, { schema });
    await migrate(pgDb, { migrationsFolder: './src/lib/db/migrations' });
    db = pgDb as unknown as AppDatabase;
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

  it('seeds e-commerce catalogue data', async () => {
    await seedDatabase(db);
    const [categories, products, variants, coupons] = await Promise.all([
      db.select().from(schema.storeCategories),
      db.select().from(schema.storeProducts),
      db.select().from(schema.storeProductVariants),
      db.select().from(schema.storeCoupons),
    ]);
    expect(categories.length).toBeGreaterThan(0);
    expect(products.length).toBeGreaterThan(0);
    expect(variants.length).toBeGreaterThan(0);
    expect(coupons.map((coupon) => coupon.code).sort()).toEqual(['FREESHIP', 'VELORA10']);
  });

  it('seeds demo store orders with order items and events', async () => {
    await seedDatabase(db);
    const [orders, items, events] = await Promise.all([
      db.select().from(schema.storeOrders),
      db.select().from(schema.storeOrderItems),
      db.select().from(schema.storeOrderEvents),
    ]);
    expect(orders).toHaveLength(3);
    expect(items.length).toBeGreaterThanOrEqual(3);
    expect(events.length).toBeGreaterThanOrEqual(6);
    expect(orders.every((order) => order.invoicePdfUrl?.startsWith('/api/store/orders/'))).toBe(true);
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
    expect(hooks[0]?.active).toBe(true);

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
});
