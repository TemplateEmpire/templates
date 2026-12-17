import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { createHash, createCipheriv, randomBytes } from 'crypto';
import * as schema from './schema';
import type { AppDatabase } from './index';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';

function encryptWebhookSecret(plaintext: string): string {
  const jwt = process.env.JWT_SECRET || 'dev-only-webhook-key';
  const key = createHash('sha256').update(`webhook-secret-encryption:${jwt}`).digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

// Override via SEED_PASSWORD env var; defaults are for local development only.
const DEMO_PASSWORD = process.env.SEED_PASSWORD || 'Password123!!';

function daysAgo(n: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString();
}

export async function seedDatabase(db: AppDatabase): Promise<void> {
  if (process.env.NODE_ENV === 'production' && process.env.DEMO_MODE !== 'true') {
    logger.warn('Refusing to seed in production. Set NODE_ENV=development or DEMO_MODE=true to seed.');
    return;
  }

  // Idempotency guard — skip if the canonical demo admin already exists.
  // Re-running `pnpm db:seed` on a populated dev/demo database should be a
  // no-op, not a unique-constraint crash.
  const existing = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, 'admin@example.com'))
    .limit(1);
  if (existing.length > 0) {
    logger.info('Seed skipped: admin@example.com already exists. Delete or truncate the users table to re-seed.');
    return;
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const now = new Date().toISOString();

  const adminId = uuidv4();
  const userId = uuidv4();
  const demoApiKey = `${SITE_CONFIG.apiKeys.prefix}demo_000000000000000000000000`;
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

    // API Keys (1 active, 1 revoked) ─────────────────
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
        url: 'https://example.com/webhook',
        encryptedSecret: encryptWebhookSecret(demoWebhookSecret),
        active: true,
        createdAt: daysAgo(30),
        updatedAt: now,
      });

    const eventTypes = ['order.created', 'order.paid', 'payout.created', 'api_key.created', 'api_key.revoked'];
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
    const notifTypes = ['marketplace', 'security', 'system', 'product', 'marketing'];
    const notifTitles: Record<string, string[]> = {
      marketplace: ['Order paid', 'Seller payout ready', 'Review published', 'Low stock alert', 'Commission batch created'],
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

    // Marketplace demo data for the Stallwold kit.
    const categoryIds = {
      studio: uuidv4(),
      travel: uuidv4(),
      creator: uuidv4(),
    };
    await tx.insert(schema.marketplaceCategories).values([
      { id: categoryIds.studio, name: 'Home Studio', slug: 'home-studio', description: 'Lighting, desk, and work-surface goods for independent sellers.', sortOrder: 1, featured: true, createdAt: now },
      { id: categoryIds.travel, name: 'Travel Ready', slug: 'travel-ready', description: 'Portable kits for operators who work between cities.', sortOrder: 2, featured: true, createdAt: now },
      { id: categoryIds.creator, name: 'Creator Tools', slug: 'creator-tools', description: 'Useful goods for creators, founders, and small teams.', sortOrder: 3, featured: true, createdAt: now },
    ]);

    const sellerIds = {
      demo: uuidv4(),
      admin: uuidv4(),
    };
    await tx.insert(schema.marketplaceSellers).values([
      {
        id: sellerIds.demo,
        userId,
        storeName: 'Northline Supply',
        slug: 'northline-supply',
        tagline: 'Well-made workspace goods for small teams.',
        bio: 'Independent marketplace seller with ready-to-ship studio essentials.',
        status: 'active',
        payoutStatus: 'ready',
        commissionRateBps: 1200,
        stripeAccountId: 'acct_demo_northline',
        ratingAverage: 480,
        createdAt: daysAgo(80),
        updatedAt: now,
      },
      {
        id: sellerIds.admin,
        userId: adminId,
        storeName: 'Fieldnote Merchants',
        slug: 'fieldnote-merchants',
        tagline: 'Travel-tested carry and compact creator tools.',
        bio: 'Admin-owned demo seller for platform oversight and moderation flows.',
        status: 'active',
        payoutStatus: 'pending_verification',
        commissionRateBps: 1400,
        stripeAccountId: 'acct_demo_fieldnote',
        ratingAverage: 465,
        createdAt: daysAgo(70),
        updatedAt: now,
      },
    ]);

    await tx.insert(schema.connectAccounts).values([
      {
        id: uuidv4(),
        userId,
        stripeAccountId: 'acct_demo_northline',
        chargesEnabled: true,
        payoutsEnabled: true,
        detailsSubmitted: true,
        country: 'US',
        createdAt: daysAgo(80),
        updatedAt: now,
      },
      {
        id: uuidv4(),
        userId: adminId,
        stripeAccountId: 'acct_demo_fieldnote',
        chargesEnabled: false,
        payoutsEnabled: false,
        detailsSubmitted: false,
        country: 'GB',
        createdAt: daysAgo(70),
        updatedAt: now,
      },
    ]);

    const productIds = {
      lamp: uuidv4(),
      tote: uuidv4(),
      shelf: uuidv4(),
      kit: uuidv4(),
      cards: uuidv4(),
    };
    await tx.insert(schema.marketplaceProducts).values([
      { id: productIds.lamp, sellerId: sellerIds.demo, categoryId: categoryIds.studio, title: 'Signal desk lamp', slug: 'signal-desk-lamp', description: 'Adjustable desk lamp with a warm light setting for evening work.', status: 'active', priceCents: 12900, compareAtCents: 15900, stockQuantity: 34, ratingAverage: 490, reviewCount: 28, featured: true, metadata: { badge: 'Creator drop', fulfilment: 'Ships in 2 days' }, createdAt: daysAgo(42), updatedAt: now },
      { id: productIds.tote, sellerId: sellerIds.demo, categoryId: categoryIds.travel, title: 'Linen launch tote', slug: 'linen-launch-tote', description: 'Limited-run carry tote with fulfilment-ready stock and storefront proof.', status: 'active', priceCents: 6200, stockQuantity: 7, ratingAverage: 470, reviewCount: 19, featured: false, metadata: { badge: 'Low stock', fulfilment: 'Ships today' }, createdAt: daysAgo(28), updatedAt: daysAgo(1) },
      { id: productIds.shelf, sellerId: sellerIds.demo, categoryId: categoryIds.studio, title: 'Modular desk shelf', slug: 'modular-desk-shelf', description: 'Stackable desk shelf with variants, reviews, and marketplace order history.', status: 'active', priceCents: 9800, stockQuantity: 18, ratingAverage: 455, reviewCount: 11, featured: true, metadata: { badge: 'Top rated', fulfilment: 'Ships this week' }, createdAt: daysAgo(32), updatedAt: daysAgo(2) },
      { id: productIds.kit, sellerId: sellerIds.admin, categoryId: categoryIds.travel, title: 'Weekender travel kit', slug: 'weekender-travel-kit', description: 'A compact pouch for chargers, cables and a notebook, sized for a weekend bag.', status: 'active', priceCents: 14900, stockQuantity: 24, ratingAverage: 460, reviewCount: 14, featured: true, metadata: { badge: 'Fast ship', fulfilment: 'Ships in 3 days' }, createdAt: daysAgo(25), updatedAt: daysAgo(3) },
      { id: productIds.cards, sellerId: sellerIds.admin, categoryId: categoryIds.creator, title: 'Creator prompt cards', slug: 'creator-prompt-cards', description: 'A small product line for testing cart, reviews, and moderation states.', status: 'active', priceCents: 3900, stockQuantity: 5, ratingAverage: 445, reviewCount: 8, featured: false, metadata: { badge: 'New merchant', fulfilment: 'Ships tomorrow' }, createdAt: daysAgo(20), updatedAt: daysAgo(2) },
    ]);

    await tx.insert(schema.marketplaceProductVariants).values([
      { id: uuidv4(), productId: productIds.lamp, name: 'Walnut', sku: 'AGO-LAMP-WALNUT', priceCents: 12900, stockQuantity: 18, active: true, createdAt: now, updatedAt: now },
      { id: uuidv4(), productId: productIds.lamp, name: 'Graphite', sku: 'AGO-LAMP-GRAPHITE', priceCents: 12900, stockQuantity: 16, active: true, createdAt: now, updatedAt: now },
      { id: uuidv4(), productId: productIds.tote, name: 'Natural', sku: 'AGO-TOTE-NATURAL', priceCents: 6200, stockQuantity: 7, active: true, createdAt: now, updatedAt: now },
      { id: uuidv4(), productId: productIds.shelf, name: 'Oak', sku: 'AGO-SHELF-OAK', priceCents: 9800, stockQuantity: 18, active: true, createdAt: now, updatedAt: now },
      { id: uuidv4(), productId: productIds.kit, name: 'Field', sku: 'AGO-KIT-FIELD', priceCents: 14900, stockQuantity: 24, active: true, createdAt: now, updatedAt: now },
      { id: uuidv4(), productId: productIds.cards, name: 'Core deck', sku: 'AGO-CARDS-CORE', priceCents: 3900, stockQuantity: 5, active: true, createdAt: now, updatedAt: now },
    ]);

    await tx.insert(schema.marketplaceProductImages).values(
      Object.entries(productIds).map(([key, productId], index) => ({
        id: uuidv4(),
        productId,
        url: `/placeholder.svg?height=720&width=960&query=stallwold-${key}-product`,
        alt: `Stallwold ${key} product visual`,
        sortOrder: index + 1,
        createdAt: now,
      })),
    );

    const orderIds = [uuidv4(), uuidv4(), uuidv4(), uuidv4()];
    await tx.insert(schema.marketplaceOrders).values([
      { id: orderIds[0]!, buyerUserId: adminId, orderNumber: 'AGO-10041', status: 'paid', paymentStatus: 'paid', subtotalCents: 19100, platformFeeCents: 2292, totalCents: 19100, buyerEmail: 'ops@example.com', buyerName: 'Ops Buyer', shippingCity: 'Austin', createdAt: daysAgo(1), updatedAt: daysAgo(1) },
      { id: orderIds[1]!, buyerUserId: null, orderNumber: 'AGO-10040', status: 'paid', paymentStatus: 'paid', subtotalCents: 9800, platformFeeCents: 1176, totalCents: 9800, buyerEmail: 'buyer@example.com', buyerName: 'Marketplace Buyer', shippingCity: 'London', createdAt: daysAgo(3), updatedAt: daysAgo(3) },
      { id: orderIds[2]!, buyerUserId: userId, orderNumber: 'AGO-10039', status: 'fulfilled', paymentStatus: 'paid', subtotalCents: 14900, platformFeeCents: 1788, totalCents: 14900, buyerEmail: 'demo@example.com', buyerName: 'Demo User', shippingCity: 'Berlin', createdAt: daysAgo(5), updatedAt: daysAgo(4) },
      { id: orderIds[3]!, buyerUserId: null, orderNumber: 'AGO-10038', status: 'paid', paymentStatus: 'paid', subtotalCents: 3900, platformFeeCents: 468, totalCents: 3900, buyerEmail: 'founder@example.com', buyerName: 'Founder Buyer', shippingCity: 'New York', createdAt: daysAgo(8), updatedAt: daysAgo(8) },
    ]);

    const orderItemIds = [uuidv4(), uuidv4(), uuidv4(), uuidv4(), uuidv4()];
    await tx.insert(schema.marketplaceOrderItems).values([
      { id: orderItemIds[0]!, orderId: orderIds[0]!, sellerId: sellerIds.demo, productId: productIds.lamp, productTitle: 'Signal desk lamp', quantity: 1, unitPriceCents: 12900, totalCents: 12900, fulfillmentStatus: 'packed', createdAt: daysAgo(1) },
      { id: orderItemIds[1]!, orderId: orderIds[0]!, sellerId: sellerIds.demo, productId: productIds.tote, productTitle: 'Linen launch tote', quantity: 1, unitPriceCents: 6200, totalCents: 6200, fulfillmentStatus: 'queued', createdAt: daysAgo(1) },
      { id: orderItemIds[2]!, orderId: orderIds[1]!, sellerId: sellerIds.demo, productId: productIds.shelf, productTitle: 'Modular desk shelf', quantity: 1, unitPriceCents: 9800, totalCents: 9800, fulfillmentStatus: 'shipped', createdAt: daysAgo(3) },
      { id: orderItemIds[3]!, orderId: orderIds[2]!, sellerId: sellerIds.admin, productId: productIds.kit, productTitle: 'Weekender travel kit', quantity: 1, unitPriceCents: 14900, totalCents: 14900, fulfillmentStatus: 'delivered', createdAt: daysAgo(5) },
      { id: orderItemIds[4]!, orderId: orderIds[3]!, sellerId: sellerIds.admin, productId: productIds.cards, productTitle: 'Creator prompt cards', quantity: 1, unitPriceCents: 3900, totalCents: 3900, fulfillmentStatus: 'queued', createdAt: daysAgo(8) },
    ]);

    await tx.insert(schema.marketplaceCommissions).values(orderItemIds.map((orderItemId, index) => {
      const sellerId = index < 3 ? sellerIds.demo : sellerIds.admin;
      const totals = [12900, 6200, 9800, 14900, 3900];
      return {
        id: uuidv4(),
        sellerId,
        orderItemId,
        amountCents: Math.round((totals[index] ?? 0) * 0.12),
        status: index === 3 ? 'paid' : 'pending',
        payoutReference: index === 3 ? 'po_demo_10039' : null,
        createdAt: daysAgo(index + 1),
        paidAt: index === 3 ? daysAgo(2) : null,
      };
    }));

    await tx.insert(schema.marketplaceReviews).values([
      { id: uuidv4(), productId: productIds.lamp, sellerId: sellerIds.demo, userId: adminId, rating: 500, title: 'Beautifully packaged', body: 'Arrived ready for the studio wall and looked exactly like the storefront.', status: 'published', createdAt: daysAgo(2) },
      { id: uuidv4(), productId: productIds.tote, sellerId: sellerIds.demo, userId: null, rating: 460, title: 'Fast shipping', body: 'Useful low-stock example for testing alerts.', status: 'published', createdAt: daysAgo(4) },
      { id: uuidv4(), productId: productIds.shelf, sellerId: sellerIds.demo, userId: null, rating: 440, title: 'Good product photos', body: 'The discovery tile helped me understand the product quickly.', status: 'pending', createdAt: daysAgo(6) },
      { id: uuidv4(), productId: productIds.kit, sellerId: sellerIds.admin, userId, rating: 470, title: 'Great travel bundle', body: 'Works well for demoing multi-seller fulfilment.', status: 'published', createdAt: daysAgo(5) },
    ]);

    // ─── Audit Log (60 entries) ─────────────────────────
    const auditActions = [
      'user.login', 'user.logout', 'user.register', 'user.profile.update',
      'user.password.change', 'api_key.created', 'api_key.revoked',
      'webhook.created', 'webhook.updated', 'commerce.connect.account_updated',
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
    const pages = ['/dashboard', '/marketplace', '/settings', '/api-keys', '/webhooks', '/analytics', '/notifications', '/audit-log'];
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
  logger.info('Seed data inserted: admin@example.com / demo@example.com (with full demo data)');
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
    .catch((err: unknown) => {
      logger.error({ err }, 'Seed failed');
      process.exitCode = 1;
    });
}
