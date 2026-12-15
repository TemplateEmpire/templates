/* DEMO_CONTENT */
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { and, eq, inArray, isNull } from 'drizzle-orm';
import { createHash, randomBytes } from 'crypto';
import * as schema from './schema';
import type { AppDatabase } from './index';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';
import { isTruthyEnv } from '@/lib/env-boolean';
import { BILLING_PLAN_CATALOG } from '@/lib/billing/plans';
import { encryptSecret } from '@/services/integration.security';

const DEFAULT_DEMO_PASSWORD = 'Password123!!';
const LOCAL_DEMO_API_KEY = `${SITE_CONFIG.apiKeys.prefix}demo_000000000000000000000000`;

function daysAgo(n: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString();
}

export async function seedDatabase(db: AppDatabase): Promise<void> {
  const production = process.env.NODE_ENV === 'production';
  if (production && !isTruthyEnv(process.env.DEMO_MODE)) {
    logger.warn('Refusing to seed in production. Set NODE_ENV=development, DEMO_MODE=true, or DEMO_MODE=1 to seed.');
    return;
  }
  if (production && !process.env.SEED_PASSWORD) {
    throw new Error('Refusing to seed production with the default demo password. Set SEED_PASSWORD first.');
  }

  const now = new Date().toISOString();
  const canonicalPlanSlugs = BILLING_PLAN_CATALOG.map((plan) => plan.slug);
  const existingSeedPlans = await db
    .select({ id: schema.plans.id, slug: schema.plans.slug })
    .from(schema.plans)
    .where(inArray(schema.plans.slug, canonicalPlanSlugs));
  const existingPlanIds = new Map(existingSeedPlans.map((plan) => [plan.slug, plan.id]));
  const planIds = new Map(
    BILLING_PLAN_CATALOG.map((plan) => [plan.slug, existingPlanIds.get(plan.slug) ?? uuidv4()]),
  );
  const proPlan = BILLING_PLAN_CATALOG.find((plan) => plan.slug === 'pro');
  const proId = planIds.get('pro');
  if (!proPlan || !proId) {
    throw new Error('Seed plan catalog is missing the Pro plan');
  }

  await db.transaction(async (tx) => {
    for (const plan of BILLING_PLAN_CATALOG) {
      const existingPlanId = existingPlanIds.get(plan.slug);
      if (existingPlanId) {
        await tx
          .update(schema.plans)
          .set({
            name: plan.name,
            priceMonthlyCents: plan.priceMonthlyCents,
            priceAnnualCents: plan.priceAnnualCents,
            features: plan.features,
            limits: plan.limits,
            sortOrder: plan.sortOrder,
            active: true,
          })
          .where(eq(schema.plans.id, existingPlanId));
        continue;
      }

      await tx.insert(schema.plans).values({
        id: planIds.get(plan.slug) ?? uuidv4(),
        name: plan.name,
        slug: plan.slug,
        priceMonthlyCents: plan.priceMonthlyCents,
        priceAnnualCents: plan.priceAnnualCents,
        features: plan.features,
        limits: plan.limits,
        sortOrder: plan.sortOrder,
        active: true,
        createdAt: now,
      });
    }
  });

  // Idempotency guard — skip if the canonical demo admin already exists.
  // Re-running `pnpm db:seed` on a populated dev/demo database should still
  // refresh canonical plan rows, then skip demo users to avoid duplicates.
  const existing = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(and(eq(schema.users.email, 'admin@example.com'), isNull(schema.users.deletedAt)))
    .limit(1);
  if (existing.length > 0) {
    logger.info('Seed demo data skipped: admin@example.com already exists. Billing plans were synced.');
    return;
  }

  const passwordHash = await bcrypt.hash(process.env.SEED_PASSWORD || DEFAULT_DEMO_PASSWORD, 12);

  const adminId = uuidv4();
  const userId = uuidv4();
  const demoApiKey = process.env.SEED_API_KEY || (production ? generateSeedApiKey() : LOCAL_DEMO_API_KEY);
  const oldDemoApiKey = `${SITE_CONFIG.apiKeys.prefix}old_0000000000000000000000000`;

  await db.transaction(async (tx) => {
    // ─── Users ──────────────────────────────────────────
    await tx.insert(schema.users)
      .values([
        {
          id: adminId,
          email: 'admin@example.com',
          emailVerified: true,
          passwordHash,
          name: 'Admin',
          role: 'admin',
          createdAt: now,
          updatedAt: now,
        },
        {
          id: userId,
          email: 'demo@example.com',
          emailVerified: true,
          passwordHash,
          name: 'Demo User',
          role: 'user',
          createdAt: now,
          updatedAt: now,
        },
      ]);

    // ─── Subscription (demo user on Pro) ────────────────
    await tx.insert(schema.subscriptions)
      .values([
        {
          id: uuidv4(),
          userId,
          planId: proId,
          stripeSubscriptionId: null,
          stripeCustomerId: null,
          status: 'active',
          currentPeriodStart: daysAgo(15),
          currentPeriodEnd: daysAgo(-15),
          createdAt: daysAgo(90),
          updatedAt: now,
        },
        {
          id: uuidv4(),
          userId: adminId,
          planId: proId,
          stripeSubscriptionId: null,
          stripeCustomerId: null,
          status: 'active',
          currentPeriodStart: daysAgo(10),
          currentPeriodEnd: daysAgo(-20),
          createdAt: daysAgo(120),
          updatedAt: now,
        },
      ]);

    // ─── Invoices (3 months of Pro billing) ─────────────
    for (let i = 0; i < 3; i++) {
      await tx.insert(schema.invoices)
        .values({
          id: uuidv4(),
          userId,
          stripeInvoiceId: `inv_demo_${i}`,
          amountCents: proPlan.priceMonthlyCents,
          currency: 'usd',
          status: 'paid',
          invoicePdfUrl: null,
          periodStart: daysAgo(90 - i * 30),
          periodEnd: daysAgo(60 - i * 30),
          createdAt: daysAgo(90 - i * 30),
        });
    }

    // ─── Invoices (4 months of Pro billing for admin) ───
    for (let i = 0; i < 4; i++) {
      await tx.insert(schema.invoices)
        .values({
          id: uuidv4(),
          userId: adminId,
          stripeInvoiceId: `inv_admin_${i}`,
          amountCents: proPlan.priceMonthlyCents,
          currency: 'usd',
          status: 'paid',
          invoicePdfUrl: null,
          periodStart: daysAgo(120 - i * 30),
          periodEnd: daysAgo(90 - i * 30),
          createdAt: daysAgo(120 - i * 30),
        });
    }

    // ─── API Keys (1 active, 1 revoked) ─────────────────
    await tx.insert(schema.apiKeys)
      .values([
        {
          id: uuidv4(),
          userId,
          name: 'Production Key',
          keyPrefix: demoApiKey.slice(0, 16),
          keyHash: createHash('sha256').update(demoApiKey).digest('hex'),
          lastUsedAt: daysAgo(1),
          revokedAt: null,
          createdAt: daysAgo(60),
        },
        {
          id: uuidv4(),
          userId,
          name: 'Old Test Key',
          keyPrefix: oldDemoApiKey.slice(0, 16),
          keyHash: createHash('sha256').update(oldDemoApiKey).digest('hex'),
          lastUsedAt: daysAgo(30),
          revokedAt: daysAgo(14),
          createdAt: daysAgo(80),
        },
      ]);

    // ─── Webhook + Events + Deliveries ──────────────────
    const webhookId = uuidv4();
    const demoWebhookSecret = 'whsec_demo_000000000000000000000000000000000000000000000000';
    await tx.insert(schema.webhooks)
      .values({
        id: webhookId,
        userId,
        url: 'https://example.invalid/webhook',
        encryptedSecret: encryptSecret(demoWebhookSecret),
        active: false,
        createdAt: daysAgo(30),
        updatedAt: now,
      });

    const eventTypes = ['invoice.paid', 'subscription.updated', 'subscription.cancelled', 'api_key.created', 'api_key.revoked'];
    await tx.insert(schema.webhookEvents)
      .values(eventTypes.map((et) => ({ webhookId, eventType: et })));

    for (let i = 0; i < 5; i++) {
      await tx.insert(schema.webhookDeliveries)
        .values({
          id: uuidv4(),
          webhookId,
          eventType: eventTypes[i]!,
          payload: JSON.stringify({ event: eventTypes[i], timestamp: daysAgo(i) }),
          responseStatus: 200,
          responseBody: '{"ok":true}',
          deliveredAt: daysAgo(i),
        });
    }

    // ─── Notifications (25, mix of read/unread) ─────────
    const notifTypes = ['billing', 'security', 'system', 'product', 'marketing'];
    const notifTitles: Record<string, string[]> = {
      billing: ['Invoice paid', 'Plan upgraded', 'Payment method expiring', 'Usage limit approaching', 'Subscription renewed'],
      security: ['New login detected', 'Password changed', 'API key created', 'Session revoked', 'Two-factor enabled'],
      system: ['Maintenance scheduled', 'New feature available', 'Terms of service updated', 'Welcome to Pro!', 'System update complete'],
      product: ['New feature released', 'Product update available', 'Beta access granted', 'Feature deprecated', 'Usage report ready'],
      marketing: ['Special offer available', 'Webinar invitation', 'Newsletter published', 'Community event', 'Referral reward earned'],
    };
    for (let i = 0; i < 25; i++) {
      const type = notifTypes[i % 5]!;
      const titles = notifTitles[type]!;
      await tx.insert(schema.notifications)
        .values({
          id: uuidv4(),
          userId,
          type,
          title: titles[Math.floor(i / 5)]!,
          body: `Details for notification ${i + 1}`,
          actionUrl: i % 3 === 0 ? '/settings' : null,
          readAt: i < 15 ? daysAgo(i) : null,
          createdAt: daysAgo(i),
        });
    }

    // ─── Notification Preferences (5 types) ─────────────
    for (const type of notifTypes) {
      await tx.insert(schema.notificationPreferences)
        .values({
          id: uuidv4(),
          userId,
          notificationType: type,
          emailEnabled: type !== 'system',
          inAppEnabled: true,
          createdAt: now,
          updatedAt: now,
        });
    }

    // ─── Audit Log (60 entries) ─────────────────────────
    const auditActions = [
      'user.login', 'user.logout', 'user.register', 'user.profile.update',
      'user.password.change', 'api_key.created', 'api_key.revoked',
      'webhook.created', 'webhook.updated', 'subscription.updated',
      'notification.preferences_updated', 'user.email_verify', 'user.email.change',
    ];
    for (let i = 0; i < 60; i++) {
      await tx.insert(schema.auditLog)
        .values({
          id: uuidv4(),
          userId: i % 3 === 0 ? adminId : userId,
          action: auditActions[i % auditActions.length]!,
          entityType: 'user',
          entityId: i % 3 === 0 ? adminId : userId,
          details: null,
          ipAddress: '127.0.0.1',
          userAgent: 'Mozilla/5.0',
          createdAt: daysAgo(i),
        });
    }

    // ─── Analytics Events (600, growth trend) ───────────
    const pages = ['/dashboard', '/billing', '/settings', '/api-keys', '/webhooks', '/analytics', '/notifications', '/audit-log'];
    const sources = ['direct', 'google', 'twitter', 'github', 'referral'];
    for (let i = 0; i < 600; i++) {
      // Weight towards recent dates for growth trend
      const maxDays = 90;
      const dayOffset = Math.floor(Math.pow(Math.random(), 1.5) * maxDays);
      // Cycle: session_start, page_view(s), session_end
      const posInSession = i % 3;
      const eventType = posInSession === 0 ? 'session_start' : posInSession === 2 ? 'session_end' : 'page_view';
      await tx.insert(schema.analyticsEvents)
        .values({
          id: uuidv4(),
          userId: i % 4 === 0 ? null : userId,
          eventType,
          pagePath: pages[i % pages.length]!,
          referrer: i % 5 === 0 ? 'https://google.com' : null,
          source: sources[i % sources.length]!,
          sessionId: `sess_${Math.floor(i / 3)}`,
          durationMs: eventType === 'session_end' ? Math.floor(Math.random() * 300000) + 5000 : Math.floor(Math.random() * 30000) + 1000,
          createdAt: daysAgo(dayOffset),
        });
    }
  });

  if (!process.env.SEED_PASSWORD) {
    logger.warn('Using default demo credentials. Set SEED_PASSWORD env var before deploying.');
  }
  if (production) {
    logger.info('Seed data inserted: admin@example.com / demo@example.com (production seed key redacted)');
  } else {
    logger.info({ demoApiKey }, 'Seed data inserted: admin@example.com / demo@example.com (with full demo data)');
  }
}

function generateSeedApiKey(): string {
  return `${SITE_CONFIG.apiKeys.prefix}${randomBytes(24).toString('base64url')}`;
}

// CLI entrypoint: npm run db:seed
const isMain = process.argv[1]?.includes('seed');
if (isMain) {
  import('./index')
    .then(async ({ closeDb, db }) => {
      try {
        await seedDatabase(db);
      } finally {
        await closeDb();
      }
    })
    .catch((err) => {
      logger.error({ err }, 'Seed failed');
      process.exitCode = 1;
    });
}
