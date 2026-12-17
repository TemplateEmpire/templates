import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { createHash, createCipheriv, randomBytes } from 'crypto';
import * as schema from './schema';
import type { AppDatabase } from './index';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';
import {
  categories as commerceCategories,
  products as commerceProducts,
  reviews as commerceReviews,
} from '@/lib/commerce/catalog';

function encryptWebhookSecret(plaintext: string): string {
  const jwt = process.env.JWT_SECRET || 'dev-only-webhook-key';
  const key = createHash('sha256').update(`webhook-secret-encryption:${jwt}`).digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

function hashSeedOrderAccessToken(token: string): string {
  return createHash('sha256').update(`store-order:${token}`).digest('hex');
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

    // Store catalogue
    await tx.insert(schema.storeCategories)
      .values(commerceCategories.map((category) => ({
        id: category.id,
        slug: category.slug,
        name: category.name,
        parentId: category.parentSlug
          ? commerceCategories.find((candidate) => candidate.slug === category.parentSlug)?.id ?? null
          : null,
        description: category.description,
        createdAt: now,
        updatedAt: now,
      })));

    await tx.insert(schema.storeProducts)
      .values(commerceProducts.map((product) => ({
        id: product.id,
        categoryId: commerceCategories.find((category) => category.slug === product.categorySlug)?.id ?? commerceCategories[0]!.id,
        slug: product.slug,
        name: product.name,
        description: product.description,
        priceCents: product.priceCents,
        compareAtCents: product.compareAtCents ?? null,
        stockQuantity: product.stock,
        status: product.status,
        badges: product.badges,
        imageTone: product.imageTone,
        seoTitle: product.seoTitle,
        seoDescription: product.seoDescription,
        digitalDelivery: product.digitalDelivery,
        featured: product.featured,
        popularity: product.popularity,
        createdAt: product.createdAt,
        updatedAt: now,
      })));

    await tx.insert(schema.storeProductVariants)
      .values(commerceProducts.flatMap((product) =>
        product.variants.map((variant, index) => ({
          id: variant.id,
          productId: product.id,
          label: variant.label,
          option: variant.option,
          priceCents: variant.priceCents,
          stock: variant.stock,
          sortOrder: index,
          createdAt: now,
          updatedAt: now,
        })),
      ));

    await tx.insert(schema.storeProductImages)
      .values(commerceProducts.map((product, index) => ({
        id: uuidv4(),
        productId: product.id,
        uploadId: null,
        url: `/products/${product.slug}.svg`,
        altText: product.name,
        sortOrder: index,
        createdAt: now,
      })));

    await tx.insert(schema.storeCoupons)
      .values([
        {
          id: uuidv4(),
          code: 'VELORA10',
          type: 'percent',
          value: 10,
          minOrderCents: 5000,
          maxUses: 500,
          usedCount: 128,
          startsAt: '2026-01-01T00:00:00.000Z',
          endsAt: '2099-12-31T23:59:59.000Z',
          active: true,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: uuidv4(),
          code: 'FREESHIP',
          type: 'shipping',
          value: 900,
          minOrderCents: 7500,
          maxUses: 300,
          usedCount: 83,
          startsAt: '2026-01-01T00:00:00.000Z',
          endsAt: '2099-12-31T23:59:59.000Z',
          active: true,
          createdAt: now,
          updatedAt: now,
        },
      ]);

    const seededOrders = [
      { id: 'ord_demo_1007', customerName: 'Maya R.', customerEmail: 'maya@example.com', status: 'processing', days: 6, totalCents: 22920 },
      { id: 'ord_demo_1006', customerName: 'Elliot S.', customerEmail: 'elliot@example.com', status: 'shipped', days: 7, totalCents: 9180 },
      { id: 'ord_demo_1005', customerName: 'Nora V.', customerEmail: 'nora@example.com', status: 'delivered', days: 8, totalCents: 16887 },
    ];

    for (const [index, order] of seededOrders.entries()) {
      const product = commerceProducts[index % commerceProducts.length]!;
      const variant = product.variants[0]!;
      const orderAccessToken = `demo-order-token-${1007 - index}`;
      await tx.insert(schema.storeOrders)
        .values({
          id: order.id,
          userId: index === 0 ? userId : null,
          orderNumber: `VEL-DEMO-${1007 - index}`,
          customerEmail: order.customerEmail,
          customerName: order.customerName,
          status: order.status,
          subtotalCents: order.totalCents,
          discountCents: 0,
          shippingCents: 0,
          taxCents: 0,
          totalCents: order.totalCents,
          currency: 'USD',
          couponCode: index === 0 ? 'VELORA10' : null,
          orderAccessTokenHash: hashSeedOrderAccessToken(orderAccessToken),
          stripeCheckoutSessionId: `cs_demo_${1007 - index}`,
          stripePaymentIntentId: `pi_demo_${1007 - index}`,
          invoiceNumber: `VEL-${1007 - index}`,
          invoicePdfUrl: `/api/store/orders/${order.id}/invoice`,
          shippingAddress: { line1: '10 Market Street', city: 'Bath', country: 'GB', postalCode: 'BA1 1AA' },
          createdAt: daysAgo(order.days),
          updatedAt: daysAgo(order.days),
        });

      await tx.insert(schema.storeOrderItems)
        .values({
          id: uuidv4(),
          orderId: order.id,
          productId: product.id,
          variantId: variant.id,
          productName: product.name,
          variantLabel: `${variant.label}: ${variant.option}`,
          quantity: index === 0 ? 3 : 1,
          unitCents: variant.priceCents,
          lineCents: order.totalCents,
          digitalDelivery: product.digitalDelivery,
          createdAt: daysAgo(order.days),
        });

      await tx.insert(schema.storeOrderEvents)
        .values([
          { id: uuidv4(), orderId: order.id, eventType: 'order.created', label: 'Order created', payload: {}, createdAt: daysAgo(order.days) },
          { id: uuidv4(), orderId: order.id, eventType: 'receipt.queued', label: 'Receipt email queued', payload: {}, createdAt: daysAgo(order.days) },
        ]);
    }

    await tx.insert(schema.storeReviews)
      .values(commerceReviews.map((review) => ({
        id: review.id,
        productId: commerceProducts.find((product) => product.slug === review.productSlug)?.id ?? commerceProducts[0]!.id,
        userId: null,
        author: review.author,
        rating: review.rating,
        body: review.body,
        status: review.status,
        createdAt: now,
      })));

    await tx.insert(schema.storeCarts)
      .values({
        id: 'cart_demo_user',
        userId,
        guestKey: null,
        createdAt: now,
        updatedAt: now,
      });

    await tx.insert(schema.storeCartItems)
      .values({
        id: uuidv4(),
        cartId: 'cart_demo_user',
        productId: commerceProducts[0]!.id,
        variantId: commerceProducts[0]!.variants[0]!.id,
        quantity: 1,
        createdAt: now,
        updatedAt: now,
      });

    await tx.insert(schema.storeWishlistItems)
      .values({
        id: uuidv4(),
        userId,
        productId: commerceProducts[1]!.id,
        createdAt: now,
      });

    // API keys (1 active, 1 revoked)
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

    const eventTypes = ['order.created', 'order.paid', 'order.shipped', 'api_key.created', 'api_key.revoked'];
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
    const notifTypes = ['order', 'security', 'system', 'product', 'marketing'];
    const notifTitles: Record<string, string[]> = {
      order: ['Order paid', 'Refund issued', 'Checkout abandoned', 'Payment review needed', 'Receipt sent'],
      security: ['New login detected', 'Password changed', 'API key created', 'Session revoked', 'Two-factor enabled'],
      system: ['Maintenance scheduled', 'New feature available', 'Terms of service updated', 'Welcome to Velora!', 'System update complete'],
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
      'webhook.created', 'webhook.updated', 'order.shipped',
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
    const pages = ['/dashboard', '/products', '/orders', '/inventory', '/coupons', '/settings', '/analytics', '/audit-log'];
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
      process.exit(1);
    });
}
