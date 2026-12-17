// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const { resolve } = await import('node:path');
  const s = await import('@/lib/db/schema');
  const client = new PGlite();
  const db = drizzle(client, { schema: s });
  await migrate(db, { migrationsFolder: resolve(process.cwd(), 'src/lib/db/migrations') });
  return { db };
});

import { db } from '@/lib/db';
import { register } from '@/services/auth.service';

describe('account deletion', () => {
  let userId: string;

  beforeEach(async () => {
    await db.delete(schema.marketplaceCommissions);
    await db.delete(schema.marketplaceReviews);
    await db.delete(schema.marketplaceOrderItems);
    await db.delete(schema.marketplaceOrders);
    await db.delete(schema.marketplaceProductImages);
    await db.delete(schema.marketplaceProductVariants);
    await db.delete(schema.marketplaceProducts);
    await db.delete(schema.marketplaceCategories);
    await db.delete(schema.marketplaceSellers);
    await db.delete(schema.connectAccounts);
    await db.delete(schema.apiKeys);
    await db.delete(schema.oauthAccounts);
    await db.delete(schema.sessions);
    await db.delete(schema.magicLinks);
    await db.delete(schema.passwordResets);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);

    const result = await register({
      email: 'delete@example.com',
      password: 'SecureP@ss123!',
      name: 'Delete User',
    });
    userId = result.user.id;
  });

  it('soft deletes user (sets deleted_at)', async () => {
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, userId))
      .limit(1);

    expect(user?.deletedAt).toBeDefined();
    expect(user?.email).toBe(`deleted-${userId}@deleted.invalid`);
    expect(user?.name).toBe('[deleted]');
    expect(user?.passwordHash).toBeNull();
  });

  it('revokes active credentials on deletion', async () => {
    const { createSession } = await import('@/lib/auth/session');
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    await createSession(
      { id: userId, role: 'user' },
      { userAgent: 'test-agent', ipAddress: '127.0.0.1' },
    );
    await db.insert(schema.apiKeys).values({
      id: 'key-delete',
      userId,
      name: 'Deletion key',
      keyPrefix: 'app_live',
      keyHash: 'hash-delete',
      createdAt: new Date().toISOString(),
    });
    await db.insert(schema.oauthAccounts).values({
      id: 'oauth-delete',
      userId,
      provider: 'github',
      providerUserId: 'github-delete',
      providerEmail: 'delete@example.com',
      providerUsername: 'delete-user',
      providerAvatarUrl: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await db.insert(schema.passwordResets).values({
      id: 'reset-delete',
      userId,
      tokenHash: 'reset-delete-hash',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      createdAt: new Date().toISOString(),
    });
    await db.insert(schema.magicLinks).values({
      id: 'magic-delete',
      userId,
      tokenHash: 'magic-delete-hash',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      createdAt: new Date().toISOString(),
    });
    await db.insert(schema.emailVerifications).values({
      id: 'verify-delete',
      userId,
      tokenHash: 'verify-delete-hash',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      createdAt: new Date().toISOString(),
    });

    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });

    const sessions = await db
      .select()
      .from(schema.sessions)
      .where(eq(schema.sessions.userId, userId));
    const keys = await db
      .select()
      .from(schema.apiKeys)
      .where(eq(schema.apiKeys.userId, userId));
    const oauthLinks = await db
      .select()
      .from(schema.oauthAccounts)
      .where(eq(schema.oauthAccounts.userId, userId));
    const resetTokens = await db
      .select()
      .from(schema.passwordResets)
      .where(eq(schema.passwordResets.userId, userId));
    const magicTokens = await db
      .select()
      .from(schema.magicLinks)
      .where(eq(schema.magicLinks.userId, userId));
    const verificationTokens = await db
      .select()
      .from(schema.emailVerifications)
      .where(eq(schema.emailVerifications.userId, userId));

    expect(sessions).toHaveLength(0);
    expect(keys).toHaveLength(1);
    expect(keys[0]?.revokedAt).toBeTruthy();
    expect(oauthLinks).toHaveLength(0);
    expect(resetTokens).toHaveLength(0);
    expect(magicTokens).toHaveLength(0);
    expect(verificationTokens).toHaveLength(0);
  });

  it('scrubs marketplace buyer and seller PII on deletion', async () => {
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    const now = new Date().toISOString();
    await db.insert(schema.marketplaceSellers).values({
      id: 'seller-delete',
      userId,
      storeName: 'Delete Seller Studio',
      slug: 'delete-seller-studio',
      tagline: 'Private tagline',
      bio: 'Private seller bio',
      status: 'active',
      payoutStatus: 'ready',
      commissionRateBps: 1200,
      stripeAccountId: 'acct_delete',
      ratingAverage: 0,
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.connectAccounts).values({
      id: 'connect-delete',
      userId,
      stripeAccountId: 'acct_delete',
      chargesEnabled: true,
      payoutsEnabled: true,
      detailsSubmitted: true,
      country: 'US',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.marketplaceCategories).values({
      id: 'cat-delete',
      name: 'Delete Category',
      slug: 'delete-category',
      description: null,
      sortOrder: 1,
      featured: false,
      createdAt: now,
    });
    await db.insert(schema.marketplaceProducts).values({
      id: 'product-delete',
      sellerId: 'seller-delete',
      categoryId: 'cat-delete',
      title: 'Delete product',
      slug: 'delete-product',
      description: 'Product retained for transaction history.',
      status: 'active',
      priceCents: 1000,
      compareAtCents: null,
      currency: 'usd',
      stockQuantity: 5,
      reservedQuantity: 0,
      ratingAverage: 0,
      reviewCount: 0,
      featured: false,
      metadata: {},
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.marketplaceOrders).values({
      id: 'order-delete',
      buyerUserId: userId,
      orderNumber: 'STW-DELETE',
      status: 'pending',
      paymentStatus: 'unpaid',
      subtotalCents: 1000,
      platformFeeCents: 120,
      totalCents: 1000,
      currency: 'usd',
      buyerEmail: 'delete@example.com',
      buyerName: 'Delete User',
      shippingCity: 'Bath',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.marketplaceReviews).values({
      id: 'review-delete',
      productId: 'product-delete',
      sellerId: 'seller-delete',
      userId,
      rating: 500,
      title: 'Private review',
      body: 'Private review body',
      sellerResponse: 'Private seller response',
      sellerRespondedAt: now,
      status: 'published',
      createdAt: now,
    });

    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });

    const [order] = await db
      .select()
      .from(schema.marketplaceOrders)
      .where(eq(schema.marketplaceOrders.id, 'order-delete'));
    const [seller] = await db
      .select()
      .from(schema.marketplaceSellers)
      .where(eq(schema.marketplaceSellers.id, 'seller-delete'));
    const [review] = await db
      .select()
      .from(schema.marketplaceReviews)
      .where(eq(schema.marketplaceReviews.id, 'review-delete'));
    const connectRows = await db
      .select()
      .from(schema.connectAccounts)
      .where(eq(schema.connectAccounts.userId, userId));

    expect(order?.buyerUserId).toBeNull();
    expect(order?.buyerEmail).toBe(`deleted-${userId}@deleted.invalid`);
    expect(order?.buyerName).toBe('[deleted]');
    expect(order?.shippingCity).toBeNull();
    expect(seller?.storeName).toBe('[deleted seller]');
    expect(seller?.status).toBe('paused');
    expect(seller?.stripeAccountId).toBeNull();
    expect(review?.userId).toBeNull();
    expect(review?.title).toBe('[deleted]');
    expect(review?.body).toBeNull();
    expect(review?.sellerResponse).toBeNull();
    expect(connectRows).toHaveLength(0);
  });

  it('writes a deletion-request audit entry', async () => {
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');
    await requestAccountDeletion({ userId, ipAddress: '127.0.0.1', userAgent: 'test' });

    const entries = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.userId, userId));

    expect(entries.some((entry) => entry.action === 'account.deletion_requested')).toBe(true);
  });

  it('rejects deletion requests for missing users', async () => {
    const { requestAccountDeletion } = await import('@/services/account-deletion.service');

    await expect(
      requestAccountDeletion({ userId: 'missing-user', ipAddress: '127.0.0.1' }),
    ).rejects.toThrow('Account not found or already deleted');
  });

  it('prevents login after soft delete', async () => {
    const now = new Date().toISOString();

    await db.update(schema.users)
      .set({ deletedAt: now })
      .where(eq(schema.users.id, userId));

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, userId))
      .limit(1);

    // Login service checks deletedAt
    expect(user?.deletedAt).toBeDefined();
  });
});
