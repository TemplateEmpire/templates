import { db } from '@/lib/db';
import {
  plans,
  subscriptions,
  invoices,
  apiKeys,
  analyticsEvents,
  users,
  uploads,
  webhooks,
} from '@/lib/db/schema';
import { eq, and, sql, count, desc, isNull } from 'drizzle-orm';
import { createHash } from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { NotFoundError, AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { env } from '@/lib/env';
import { SITE_CONFIG } from '@/lib/site-config';
import { getBillingEntitlements } from '@/lib/billing/billing-entitlements';

const STRIPE_API = 'https://api.stripe.com/v1';
const CHECKOUT_SESSION_EXPIRES_SECONDS = 31 * 60;
const CHECKOUT_LOCK_WINDOW_MS = CHECKOUT_SESSION_EXPIRES_SECONDS * 1000;

type CheckoutLockSubscription = typeof subscriptions.$inferSelect;

type StripePriceResponse = {
  active?: boolean;
  unit_amount?: number | null;
  currency?: string | null;
  recurring?: { interval?: string | null; interval_count?: number | null } | null;
};

const BILLING_CURRENCY = 'usd';

async function getActiveBillingUser(userId: string): Promise<{ email: string }> {
  const [user] = await db
    .select({ email: users.email })
    .from(users)
    .where(and(eq(users.id, userId), isNull(users.deletedAt)))
    .limit(1);

  if (!user) {
    throw new NotFoundError('User', userId);
  }

  return user;
}

export async function getPlans(): Promise<{
  plans: {
    id: string;
    name: string;
    slug: string;
    priceMonthly: number;
    priceAnnual: number;
    features: string[];
    limits: Record<string, number>;
  }[];
}> {
  const allPlans = await db
    .select()
    .from(plans)
    .where(eq(plans.active, true))
    .orderBy(plans.sortOrder);

  return {
    plans: allPlans.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      priceMonthly: p.priceMonthlyCents,
      priceAnnual: p.priceAnnualCents,
      features: (p.features ?? []) as string[],
      limits: (p.limits ?? {}) as Record<string, number>,
    })),
  };
}

export async function getSubscription(userId: string): Promise<{
  subscription: null;
  currentPlan: { id: string; name: string; slug: string; priceMonthly: number };
} | {
  subscription: {
    id: string;
    plan: { id: string; name: string; slug: string; priceMonthly: number };
    status: string;
    currentPeriodStart: string | null;
    currentPeriodEnd: string | null;
    cancelledAt: string | null;
  };
  currentPlan: { id: string; name: string; slug: string; priceMonthly: number };
}> {
  // Single query: left join subscription with plan
  const [result] = await db
    .select({
      subId: subscriptions.id,
      planId: subscriptions.planId,
      status: subscriptions.status,
      currentPeriodStart: subscriptions.currentPeriodStart,
      currentPeriodEnd: subscriptions.currentPeriodEnd,
      cancelledAt: subscriptions.cancelledAt,
      planName: plans.name,
      planSlug: plans.slug,
      planPriceMonthly: plans.priceMonthlyCents,
    })
    .from(subscriptions)
    .innerJoin(plans, eq(subscriptions.planId, plans.id))
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  if (!result) {
    // No subscription: look up the free plan in one query.
    const [freePlan] = await db.select().from(plans).where(eq(plans.slug, 'free')).limit(1);
    return {
      subscription: null,
      currentPlan: freePlan
        ? {
            id: freePlan.id,
            name: freePlan.name,
            slug: freePlan.slug,
            priceMonthly: freePlan.priceMonthlyCents,
          }
        : { id: '', name: 'Free', slug: 'free', priceMonthly: 0 },
    };
  }

  const planInfo = {
    id: result.planId,
    name: result.planName,
    slug: result.planSlug,
    priceMonthly: result.planPriceMonthly,
  };

  return {
    subscription: {
      id: result.subId,
      plan: planInfo,
      status: result.status,
      currentPeriodStart: result.currentPeriodStart,
      currentPeriodEnd: result.currentPeriodEnd,
      cancelledAt: result.cancelledAt,
    },
    currentPlan: planInfo,
  };
}

/**
 * Create a Stripe subscription Checkout Session.
 *
 * Routing is driven by `SITE_CONFIG.commerce.mode`:
 *  - 'subscription' -> Stripe Checkout `mode=subscription`.
 *  - other modes should use family-specific checkout services.
 *
 * Auth is required: callers pass the authenticated `userId`.
 */
export async function createCheckoutSession(
  userId: string,
  planId: string,
  interval: string,
): Promise<{ checkoutUrl: string; demo: boolean }> {
  const commerceMode = SITE_CONFIG.commerce.mode;
  if (commerceMode !== 'subscription') {
    throw new AppError(
      'NOT_IMPLEMENTED',
      `commerce.mode '${commerceMode}' is not yet supported.`,
      501,
    );
  }
  if (!userId) {
    throw new AppError('UNAUTHORIZED', 'Sign in to check out.', 401);
  }

  const activeUser = await getActiveBillingUser(userId);

  // Verify plan exists and is active
  const [plan] = await db
    .select()
    .from(plans)
    .where(and(eq(plans.id, planId), eq(plans.active, true)))
    .limit(1);

  if (!plan) {
    throw new NotFoundError('Plan', planId);
  }

  const [currentSub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  if (currentSub?.status === 'active' && currentSub.planId === planId) {
    throw new AppError('SAME_PLAN', 'You are already on this plan', 422);
  }
  if (currentSub?.stripeCustomerId && currentSub.status !== 'cancelled') {
    throw new AppError(
      'PLAN_CHANGE_REQUIRES_PORTAL',
      'Use the billing portal to change an existing subscription.',
      422,
    );
  }
  if (hasFreshPendingCheckout(currentSub)) {
    throw new AppError(
      'CHECKOUT_IN_PROGRESS',
      'A checkout session is already in progress. Complete it or try again shortly.',
      409,
    );
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction && (!stripeKey || env.DEMO_MODE)) {
    throw new AppError(
      'STRIPE_NOT_CONFIGURED',
      'Stripe checkout is not configured for production.',
      503,
    );
  }

  if (!stripeKey || env.DEMO_MODE) {
    return {
      checkoutUrl: `${appUrl}/billing?demo_checkout=true&plan=${plan.slug}&interval=${interval}`,
      demo: true,
    };
  }

  // Resolve Stripe price ID from env vars: STRIPE_PRICE_ID_{SLUG}_MONTHLY/ANNUAL.
  // The inherited billing service is subscription-only; templates with a
  // different checkout model should provide their own domain-specific service.
  const slugKey = plan.slug.toUpperCase().replace(/-/g, '_');
  const envKey =
    interval === 'annual'
      ? `STRIPE_PRICE_ID_${slugKey}_ANNUAL`
      : `STRIPE_PRICE_ID_${slugKey}_MONTHLY`;
  const priceId = process.env[envKey];

  if (!priceId) {
    throw new AppError(
      'STRIPE_NOT_CONFIGURED',
      `Stripe price ID not found. Set ${envKey} in your .env file.`,
      isProduction ? 503 : 422,
    );
  }

  if (!stripeWebhookSecret) {
    throw new AppError(
      'STRIPE_NOT_CONFIGURED',
      'Stripe checkout requires STRIPE_WEBHOOK_SECRET before creating real Checkout sessions.',
      503,
    );
  }

  await verifyStripePriceMatchesPlan(stripeKey, priceId, interval, {
    priceMonthlyCents: plan.priceMonthlyCents,
    priceAnnualCents: plan.priceAnnualCents,
  });

  const checkoutLock = await acquirePendingCheckoutLock(
    currentSub,
    userId,
    planId,
    new Date().toISOString(),
  );
  const checkoutStartedAt = checkoutLock.lockedAt;

  // Idempotency key: a developer double-clicking "Subscribe" while the local pending
  // checkout lock is fresh must not create two Checkout Sessions. The timestamp
  // is the lock version, so a retry after the Checkout Session expires gets a new
  // Stripe idempotency key.
  const idempotencyScope = createHash('sha256').update(userId).digest('hex').slice(0, 16);
  const idempotencyVersion = createHash('sha256')
    .update(`${userId}:${planId}:${interval}:${checkoutStartedAt}`)
    .digest('hex')
    .slice(0, 16);
  const idempotencyKey = `checkout:${idempotencyScope}:${planId}:${interval}:${idempotencyVersion}`;

  // Create Stripe Checkout Session via REST API (no SDK dependency)
  const params: Record<string, string> = {
    mode: 'subscription',
    'line_items[0][price]': priceId,
    'line_items[0][quantity]': '1',
    success_url: `${appUrl}/billing?checkout=success`,
    cancel_url: `${appUrl}/billing?checkout=cancel`,
    expires_at: String(Math.floor(Date.now() / 1000) + CHECKOUT_SESSION_EXPIRES_SECONDS),
    'metadata[planId]': planId,
    'metadata[interval]': interval,
    'metadata[priceId]': priceId,
    'subscription_data[metadata][planId]': planId,
    'subscription_data[metadata][interval]': interval,
    'subscription_data[metadata][priceId]': priceId,
  };
  params['metadata[userId]'] = userId;
  params['subscription_data[metadata][userId]'] = userId;
  if (currentSub?.stripeCustomerId) {
    params.customer = currentSub.stripeCustomerId;
  } else {
    params.customer_email = activeUser.email;
  }

  const res = await fetch(`${STRIPE_API}/checkout/sessions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${stripeKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Idempotency-Key': idempotencyKey,
    },
    body: new URLSearchParams(params),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    logger.error({ status: res.status, error: err }, 'Stripe checkout session creation failed');
    await releasePendingCheckoutLock(checkoutLock);
    throw new AppError('STRIPE_ERROR', 'Failed to create checkout session', 502);
  }

  const session = (await res.json()) as { url: string };
  return { checkoutUrl: session.url, demo: false };
}

async function verifyStripePriceMatchesPlan(
  stripeKey: string,
  priceId: string,
  interval: string,
  plan: { priceMonthlyCents: number; priceAnnualCents: number },
): Promise<void> {
  const res = await fetch(`${STRIPE_API}/prices/${encodeURIComponent(priceId)}`, {
    headers: { Authorization: `Bearer ${stripeKey}` },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    logger.error({ priceId, status: res.status, error: err }, 'Stripe price lookup failed');
    throw new AppError('STRIPE_ERROR', 'Failed to verify Stripe price', 502);
  }

  const stripePrice = (await res.json()) as StripePriceResponse;
  const expectedAmount = interval === 'annual' ? plan.priceAnnualCents : plan.priceMonthlyCents;
  const expectedInterval = interval === 'annual' ? 'year' : 'month';
  const expectedIntervalCount = 1;
  const stripeCurrency = stripePrice.currency?.toLowerCase();

  if (
    stripePrice.active === false ||
    stripePrice.unit_amount !== expectedAmount ||
    stripeCurrency !== BILLING_CURRENCY ||
    stripePrice.recurring?.interval !== expectedInterval ||
    stripePrice.recurring?.interval_count !== expectedIntervalCount
  ) {
    logger.error(
      {
        priceId,
        expectedAmount,
        expectedInterval,
        expectedIntervalCount,
        stripeAmount: stripePrice.unit_amount,
        stripeCurrency,
        stripeInterval: stripePrice.recurring?.interval,
        stripeIntervalCount: stripePrice.recurring?.interval_count,
        stripeActive: stripePrice.active,
      },
      'Stripe price does not match local plan',
    );
    throw new AppError(
      'STRIPE_PRICE_MISMATCH',
      'Stripe price does not match the selected plan.',
      422,
    );
  }
}

function hasFreshPendingCheckout(subscription: CheckoutLockSubscription | undefined): boolean {
  if (!subscription || subscription.status !== 'incomplete' || !subscription.updatedAt) {
    return false;
  }
  return Date.now() - new Date(subscription.updatedAt).getTime() < CHECKOUT_LOCK_WINDOW_MS;
}

async function acquirePendingCheckoutLock(
  currentSub: CheckoutLockSubscription | undefined,
  userId: string,
  planId: string,
  now: string,
): Promise<{ id: string; lockedAt: string; previous: CheckoutLockSubscription | undefined }> {
  if (currentSub) {
    const [lock] = await db
      .update(subscriptions)
      .set({
        planId,
        status: 'incomplete',
        stripeSubscriptionId: null,
        stripeCustomerId: currentSub.stripeCustomerId,
        currentPeriodStart: null,
        currentPeriodEnd: null,
        cancelledAt: null,
        updatedAt: now,
      })
      .where(
        and(
          eq(subscriptions.id, currentSub.id),
          eq(subscriptions.status, currentSub.status),
          eq(subscriptions.updatedAt, currentSub.updatedAt),
        ),
      )
      .returning({ id: subscriptions.id, updatedAt: subscriptions.updatedAt });

    if (!lock) {
      throw new AppError(
        'CHECKOUT_IN_PROGRESS',
        'A checkout session is already in progress. Complete it or try again shortly.',
        409,
      );
    }
    return { id: lock.id, lockedAt: lock.updatedAt, previous: currentSub };
  }

  const [lock] = await db
    .insert(subscriptions)
    .values({
      id: uuidv4(),
      userId,
      planId,
      status: 'incomplete',
      currentPeriodStart: null,
      currentPeriodEnd: null,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing({ target: subscriptions.userId })
    .returning({ id: subscriptions.id, updatedAt: subscriptions.updatedAt });

  if (!lock) {
    throw new AppError(
      'CHECKOUT_IN_PROGRESS',
      'A checkout session is already in progress. Complete it or try again shortly.',
      409,
    );
  }
  return { id: lock.id, lockedAt: lock.updatedAt, previous: undefined };
}

async function releasePendingCheckoutLock(
  lock:
    | { id: string; lockedAt: string; previous: CheckoutLockSubscription | undefined }
    | undefined,
) {
  if (!lock) return;

  try {
    if (!lock.previous) {
      await db
        .delete(subscriptions)
        .where(
          and(
            eq(subscriptions.id, lock.id),
            eq(subscriptions.status, 'incomplete'),
            eq(subscriptions.updatedAt, lock.lockedAt),
          ),
        );
      return;
    }

    await db
      .update(subscriptions)
      .set({
        planId: lock.previous.planId,
        status: lock.previous.status,
        stripeSubscriptionId: lock.previous.stripeSubscriptionId,
        stripeCustomerId: lock.previous.stripeCustomerId,
        currentPeriodStart: lock.previous.currentPeriodStart,
        currentPeriodEnd: lock.previous.currentPeriodEnd,
        cancelledAt: lock.previous.cancelledAt,
        updatedAt: lock.previous.updatedAt,
      })
      .where(
        and(
          eq(subscriptions.id, lock.id),
          eq(subscriptions.status, 'incomplete'),
          eq(subscriptions.updatedAt, lock.lockedAt),
        ),
      );
  } catch (err) {
    logger.error({ err, subscriptionId: lock.id }, 'Failed to release pending checkout lock');
  }
}

export async function createPortalSession(userId: string): Promise<{ portalUrl: string; demo: boolean }> {
  await getActiveBillingUser(userId);

  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const isProduction = env.NODE_ENV === 'production';

  if (isProduction && (!stripeKey || env.DEMO_MODE)) {
    throw new AppError(
      'STRIPE_NOT_CONFIGURED',
      'Stripe billing portal is not configured for production.',
      503,
    );
  }

  if (!stripeKey || env.DEMO_MODE) {
    if (!sub) {
      throw new AppError('NO_SUBSCRIPTION', 'No active subscription found', 422);
    }
    return {
      portalUrl: `${appUrl}/billing?demo_portal=true`,
      demo: true,
    };
  }

  if (!sub?.stripeCustomerId) {
    throw new AppError('NO_SUBSCRIPTION', 'No active subscription found', 422);
  }

  if (!stripeWebhookSecret) {
    throw new AppError(
      'STRIPE_NOT_CONFIGURED',
      'Stripe billing portal requires STRIPE_WEBHOOK_SECRET before creating real portal sessions.',
      503,
    );
  }

  // Idempotency key collapses rapid-fire clicks on "Manage billing" within the same minute.
  const portalIdempotencyKey = `portal:${userId}:${Math.floor(Date.now() / 60_000)}`;

  // Create Stripe Billing Portal Session via REST API (no SDK dependency)
  const res = await fetch(`${STRIPE_API}/billing_portal/sessions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${stripeKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Idempotency-Key': portalIdempotencyKey,
    },
    body: new URLSearchParams({
      customer: sub.stripeCustomerId,
      return_url: `${appUrl}/billing`,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    logger.error({ status: res.status, error: err }, 'Stripe portal session creation failed');
    throw new AppError('STRIPE_ERROR', 'Failed to create portal session', 502);
  }

  const session = (await res.json()) as { url: string };
  return { portalUrl: session.url, demo: false };
}

export async function getInvoices(userId: string, page: number, limit: number): Promise<{
  invoices: {
    id: string;
    amountCents: number;
    currency: string;
    status: string;
    pdfUrl: string | null;
    periodStart: string;
    periodEnd: string;
    createdAt: string;
  }[];
  meta: { total: number; page: number; limit: number; hasMore: boolean };
}> {
  const offset = (page - 1) * limit;

  const items = await db
    .select({
      id: invoices.id,
      amountCents: invoices.amountCents,
      currency: invoices.currency,
      status: invoices.status,
      pdfUrl: invoices.invoicePdfUrl,
      periodStart: invoices.periodStart,
      periodEnd: invoices.periodEnd,
      createdAt: invoices.createdAt,
    })
    .from(invoices)
    .where(eq(invoices.userId, userId))
    .orderBy(desc(invoices.createdAt), desc(invoices.id))
    .limit(limit)
    .offset(offset);

  const [totalResult] = await db
    .select({ count: count() })
    .from(invoices)
    .where(eq(invoices.userId, userId))
    .limit(1);

  const total = totalResult?.count ?? 0;

  return {
    invoices: items,
    meta: { total, page, limit, hasMore: offset + items.length < total },
  };
}

export async function getUsage(userId: string): Promise<{
  usage: {
    apiCallsMonthly: { current: number; limit: number; percentage: number };
    apiKeysMax: { current: number; limit: number; percentage: number };
    webhooksMax: { current: number; limit: number; percentage: number };
    storageMb: { current: number; limit: number; percentage: number };
  };
  plan: { name: string; slug: string };
}> {
  const { limits, plan: planInfo } = await getBillingEntitlements(userId);

  // Count active API keys
  const [activeKeys] = await db
    .select({ count: count() })
    .from(apiKeys)
    .where(and(eq(apiKeys.userId, userId), sql`${apiKeys.revokedAt} IS NULL`))
    .limit(1);

  const [activeWebhooks] = await db
    .select({ count: count() })
    .from(webhooks)
    .where(and(eq(webhooks.userId, userId), eq(webhooks.active, true)))
    .limit(1);

  // Approximate API calls from analytics events this month
  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);

  const [apiCalls] = await db
    .select({ count: count() })
    .from(analyticsEvents)
    .where(
      and(
        eq(analyticsEvents.userId, userId),
        eq(analyticsEvents.eventType, 'api_request'),
        sql`${analyticsEvents.createdAt} >= ${monthStart.toISOString()}`,
      ),
    )
    .limit(1);

  const currentApiCalls = apiCalls?.count ?? 0;
  const currentKeys = activeKeys?.count ?? 0;
  const currentWebhooks = activeWebhooks?.count ?? 0;
  const [storage] = await db
    .select({ bytes: sql<number>`coalesce(sum(${uploads.size}), 0)` })
    .from(uploads)
    .where(eq(uploads.userId, userId))
    .limit(1);
  const currentStorageMb = Math.round(((storage?.bytes ?? 0) / (1024 * 1024)) * 10) / 10;

  return {
    usage: {
      apiCallsMonthly: {
        current: currentApiCalls,
        limit: limits.apiCallsPerMonth,
        percentage:
          limits.apiCallsPerMonth > 0
            ? Math.round((currentApiCalls / limits.apiCallsPerMonth) * 1000) / 10
            : 0,
      },
      apiKeysMax: {
        current: currentKeys,
        limit: limits.apiKeys,
        percentage: limits.apiKeys > 0 ? Math.round((currentKeys / limits.apiKeys) * 1000) / 10 : 0,
      },
      webhooksMax: {
        current: currentWebhooks,
        limit: limits.webhooks,
        percentage:
          limits.webhooks > 0 ? Math.round((currentWebhooks / limits.webhooks) * 1000) / 10 : 0,
      },
      storageMb: {
        current: currentStorageMb,
        limit: limits.storageMb,
        percentage:
          limits.storageMb > 0 ? Math.round((currentStorageMb / limits.storageMb) * 1000) / 10 : 0,
      },
    },
    plan: planInfo,
  };
}

// The Stripe webhook event handler is implemented in billing.webhook.service.ts
// (extracted to keep this file under the route/service size guideline).
// Re-exported here so existing callers continue to work without import changes.
export { getPaymentMethod } from './billing.payment-method.service';
export { handleWebhookEvent } from './billing.webhook.service';
