import { and, eq, inArray } from 'drizzle-orm';
import { db, type AppDatabase } from '@/lib/db';
import { plans, subscriptions } from '@/lib/db/schema';

type TransactionCallback = Parameters<AppDatabase['transaction']>[0];
type BillingEntitlementsTransaction = Parameters<TransactionCallback>[0];

export type BillingEntitlementsDatabase = AppDatabase | BillingEntitlementsTransaction;

export type BillingEntitlementLimits = {
  apiCallsPerMonth: number;
  apiKeys: number;
  storageMb: number;
  webhooks: number;
};

export type BillingEntitlementFeature = keyof BillingEntitlementLimits;

export type BillingEntitlements = {
  plan: { name: string; slug: string };
  limits: BillingEntitlementLimits;
  hasActiveSubscription: boolean;
  canUse: (feature: BillingEntitlementFeature, requested?: number) => boolean;
};

const FREE_PLAN_LIMITS: BillingEntitlementLimits = {
  apiCallsPerMonth: 100,
  apiKeys: 1,
  storageMb: 100,
  webhooks: 0,
};

const FREE_PLAN = { name: 'Free', slug: 'free' };

/**
 * Single source for billing entitlements used by runtime feature gates.
 * User roles answer "who is this user?"; this helper answers "what does the
 * current billing plan allow this user to do?".
 */
export async function getBillingEntitlements(
  userId: string,
  database: BillingEntitlementsDatabase = db,
): Promise<BillingEntitlements> {
  const [subWithPlan] = await database
    .select({
      planName: plans.name,
      planSlug: plans.slug,
      planLimits: plans.limits,
    })
    .from(subscriptions)
    .innerJoin(plans, eq(subscriptions.planId, plans.id))
    .where(
      and(eq(subscriptions.userId, userId), inArray(subscriptions.status, ['active', 'trialing'])),
    )
    .limit(1);

  const limits = {
    ...FREE_PLAN_LIMITS,
    ...((subWithPlan?.planLimits ?? {}) as Partial<BillingEntitlementLimits>),
  };
  const plan = subWithPlan
    ? { name: subWithPlan.planName, slug: subWithPlan.planSlug }
    : FREE_PLAN;

  return {
    plan,
    limits,
    hasActiveSubscription: Boolean(subWithPlan),
    canUse(feature, requested = 1) {
      return (limits[feature] ?? 0) >= requested;
    },
  };
}

export async function getBillingLimit(
  userId: string,
  feature: BillingEntitlementFeature,
  database: BillingEntitlementsDatabase = db,
): Promise<number> {
  const { limits } = await getBillingEntitlements(userId, database);
  return limits[feature];
}
