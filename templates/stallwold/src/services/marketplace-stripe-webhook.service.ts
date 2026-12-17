import { and, eq, sql } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { type AppDatabase } from '@/lib/db';
import {
  auditLog,
  connectAccounts,
  marketplaceCommissions,
  marketplaceOrderItems,
  marketplaceOrders,
  marketplaceProducts,
  marketplaceSellers,
} from '@/lib/db/schema';
import { logger } from '@/lib/logger';
import { env } from '@/lib/env';

type TransactionCallback = Parameters<AppDatabase['transaction']>[0];
type StripeWebhookTransaction = Parameters<TransactionCallback>[0];

function asBoolean(value: unknown): boolean {
  return value === true;
}

function metadataValue(data: Record<string, unknown>, key: string): string | null {
  const metadata = data.metadata;
  if (!metadata || typeof metadata !== 'object') return null;
  const value = (metadata as Record<string, unknown>)[key];
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function shouldSkipDemoWebhook(): boolean {
  return env.DEMO_MODE && process.env.NODE_ENV !== 'production';
}

export async function handleMarketplaceStripeWebhookEvent(
  eventType: string,
  data: Record<string, unknown>,
  database: StripeWebhookTransaction,
): Promise<void> {
  if (shouldSkipDemoWebhook()) {
    logger.info({ eventType, dataKeys: Object.keys(data) }, 'Stripe marketplace webhook event (demo mode no-op)');
    return;
  }

  if (eventType === 'payment_intent.succeeded') {
    await markMarketplaceOrderPaid(data, database);
    return;
  }

  if (eventType === 'payment_intent.payment_failed' || eventType === 'payment_intent.canceled') {
    await markMarketplaceOrderPaymentFailed(data, database);
    return;
  }

  if (eventType !== 'account.updated') {
    logger.info({ eventType }, 'Stripe marketplace webhook event ignored');
    return;
  }

  const stripeAccountId = typeof data.id === 'string' ? data.id : undefined;
  if (!stripeAccountId) {
    logger.warn({ eventType }, 'Stripe account.updated webhook missing account id');
    return;
  }

  const [existing] = await database
    .select({ id: connectAccounts.id, userId: connectAccounts.userId })
    .from(connectAccounts)
    .where(eq(connectAccounts.stripeAccountId, stripeAccountId))
    .limit(1);

  if (!existing) {
    logger.info({ stripeAccountId }, 'Stripe account.updated for unknown marketplace seller');
    return;
  }

  const chargesEnabled = asBoolean(data.charges_enabled);
  const payoutsEnabled = asBoolean(data.payouts_enabled);
  const detailsSubmitted = asBoolean(data.details_submitted);
  const now = new Date().toISOString();
  const payoutStatus = chargesEnabled && payoutsEnabled ? 'ready' : 'pending_verification';

  await database
    .update(connectAccounts)
    .set({ chargesEnabled, payoutsEnabled, detailsSubmitted, updatedAt: now })
    .where(eq(connectAccounts.stripeAccountId, stripeAccountId));

  await database
    .update(marketplaceSellers)
    .set({ payoutStatus, updatedAt: now })
    .where(eq(marketplaceSellers.userId, existing.userId));
}

async function markMarketplaceOrderPaid(
  data: Record<string, unknown>,
  database: StripeWebhookTransaction,
): Promise<void> {
  const orderId = metadataValue(data, 'orderId');
  if (!orderId) {
    logger.info('Stripe payment_intent.succeeded without marketplace order metadata');
    return;
  }

  const [order] = await database
    .select()
    .from(marketplaceOrders)
    .where(eq(marketplaceOrders.id, orderId))
    .limit(1);

  if (!order) {
    logger.warn({ orderId }, 'Stripe payment_intent.succeeded for unknown marketplace order');
    return;
  }
  if (order.paymentStatus === 'paid') return;
  if (order.status !== 'pending' || order.paymentStatus !== 'unpaid') {
    throw new Error(`Marketplace order ${order.id} is not payable`);
  }

  const items = await database
    .select()
    .from(marketplaceOrderItems)
    .where(eq(marketplaceOrderItems.orderId, order.id));

  let remainingFee = order.platformFeeCents;
  const now = new Date().toISOString();
  for (const [index, item] of items.entries()) {
    await captureMarketplaceOrderItemInventory(item, order.id, database, now);

    const commissionAmount = index === items.length - 1
      ? remainingFee
      : Math.round(order.platformFeeCents * (item.totalCents / order.subtotalCents));
    remainingFee -= commissionAmount;

    await database.insert(marketplaceCommissions).values({
      id: uuidv4(),
      sellerId: item.sellerId,
      orderItemId: item.id,
      amountCents: commissionAmount,
      currency: order.currency,
      status: 'pending',
      createdAt: now,
    });
  }

  await database
    .update(marketplaceOrderItems)
    .set({ fulfillmentStatus: 'queued' })
    .where(eq(marketplaceOrderItems.orderId, order.id));

  await database
    .update(marketplaceOrders)
    .set({
      status: 'paid',
      paymentStatus: 'paid',
      updatedAt: now,
    })
    .where(eq(marketplaceOrders.id, order.id));

  await database.insert(auditLog).values({
    id: uuidv4(),
    userId: order.buyerUserId,
    action: 'commerce.connect.payment_succeeded',
    entityType: 'payment_intent',
    entityId: typeof data.id === 'string' ? data.id : null,
    details: JSON.stringify({
      orderId: order.id,
      orderNumber: order.orderNumber,
      amount: order.totalCents,
      currency: order.currency,
      applicationFeeAmount: order.platformFeeCents,
    }),
    createdAt: now,
  });
}

async function markMarketplaceOrderPaymentFailed(
  data: Record<string, unknown>,
  database: StripeWebhookTransaction,
): Promise<void> {
  const orderId = metadataValue(data, 'orderId');
  if (!orderId) return;

  const now = new Date().toISOString();
  const [order] = await database
    .update(marketplaceOrders)
    .set({
      status: 'payment_failed',
      paymentStatus: 'failed',
      updatedAt: now,
    })
    .where(and(
      eq(marketplaceOrders.id, orderId),
      eq(marketplaceOrders.paymentStatus, 'unpaid'),
    ))
    .returning();

  if (!order) return;

  await releaseMarketplaceOrderReservations(order.id, database, now);

  await database.insert(auditLog).values({
    id: uuidv4(),
    userId: order.buyerUserId,
    action: 'commerce.connect.payment_failed',
    entityType: 'payment_intent',
    entityId: typeof data.id === 'string' ? data.id : null,
    details: JSON.stringify({
      orderId: order.id,
      orderNumber: order.orderNumber,
      amount: order.totalCents,
      currency: order.currency,
    }),
    createdAt: now,
  });
}

async function releaseMarketplaceOrderReservations(
  orderId: string,
  database: StripeWebhookTransaction,
  releasedAt: string,
): Promise<void> {
  const items = await database
    .select()
    .from(marketplaceOrderItems)
    .where(eq(marketplaceOrderItems.orderId, orderId));

  for (const item of items) {
    if (item.fulfillmentStatus !== 'reserved') continue;
    await database
      .update(marketplaceProducts)
      .set({
        reservedQuantity: sql`greatest(${marketplaceProducts.reservedQuantity} - ${item.quantity}, 0)`,
        updatedAt: releasedAt,
      })
      .where(eq(marketplaceProducts.id, item.productId));
  }

  await database
    .update(marketplaceOrderItems)
    .set({ fulfillmentStatus: 'payment_failed' })
    .where(eq(marketplaceOrderItems.orderId, orderId));
}

async function captureMarketplaceOrderItemInventory(
  item: typeof marketplaceOrderItems.$inferSelect,
  orderId: string,
  database: StripeWebhookTransaction,
  capturedAt: string,
): Promise<void> {
  const reservedOrder = item.fulfillmentStatus === 'reserved';
  const updatedProducts = reservedOrder
    ? await database
      .update(marketplaceProducts)
      .set({
        stockQuantity: sql`${marketplaceProducts.stockQuantity} - ${item.quantity}`,
        reservedQuantity: sql`${marketplaceProducts.reservedQuantity} - ${item.quantity}`,
        updatedAt: capturedAt,
      })
      .where(and(
        eq(marketplaceProducts.id, item.productId),
        sql`${marketplaceProducts.reservedQuantity} >= ${item.quantity}`,
      ))
      .returning({ id: marketplaceProducts.id })
    : await database
      .update(marketplaceProducts)
      .set({
        stockQuantity: sql`${marketplaceProducts.stockQuantity} - ${item.quantity}`,
        updatedAt: capturedAt,
      })
      .where(and(
        eq(marketplaceProducts.id, item.productId),
        sql`${marketplaceProducts.stockQuantity} - ${marketplaceProducts.reservedQuantity} >= ${item.quantity}`,
      ))
      .returning({ id: marketplaceProducts.id });

  if (updatedProducts.length === 0) {
    throw new Error(
      reservedOrder
        ? `Missing stock reservation to capture marketplace order ${orderId}`
        : `Insufficient stock to capture legacy marketplace order ${orderId}`,
    );
  }
}
