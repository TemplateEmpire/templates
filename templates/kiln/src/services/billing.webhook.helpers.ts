import { plans } from '@/lib/db/schema';
import { eq, or } from 'drizzle-orm';
import type { AppDatabase } from '@/lib/db';

type TransactionCallback = Parameters<AppDatabase['transaction']>[0];
export type BillingTransaction = Parameters<TransactionCallback>[0];
export type BillingDatabase = AppDatabase | BillingTransaction;

export async function withBillingTransaction<T>(
  database: BillingDatabase,
  callback: (tx: BillingTransaction) => Promise<T>,
): Promise<T> {
  if ('transaction' in database) {
    return database.transaction(callback);
  }
  return callback(database);
}

export function isoFromStripeSeconds(value: unknown): string | undefined {
  return typeof value === 'number' && Number.isFinite(value)
    ? new Date(value * 1000).toISOString()
    : undefined;
}

export function addBillingPeriod(startIso: string, interval: string | undefined): string {
  const end = new Date(startIso);
  if (interval === 'annual') {
    end.setUTCFullYear(end.getUTCFullYear() + 1);
  } else {
    end.setUTCMonth(end.getUTCMonth() + 1);
  }
  return end.toISOString();
}

export async function requireLocalPlan(tx: BillingTransaction, planId: string): Promise<void> {
  const [plan] = await tx.select({ id: plans.id }).from(plans).where(eq(plans.id, planId)).limit(1);
  if (!plan) {
    throw new Error(`Stripe checkout references unknown local plan: ${planId}`);
  }
}

function stripePriceEnvKey(slug: string, interval: 'monthly' | 'annual'): string {
  const slugKey = slug.toUpperCase().replace(/-/g, '_');
  return `STRIPE_PRICE_ID_${slugKey}_${interval === 'annual' ? 'ANNUAL' : 'MONTHLY'}`;
}

export async function findLocalPlanIdByStripePrice(
  database: BillingDatabase,
  stripePriceId: string | undefined,
): Promise<string | undefined> {
  if (!stripePriceId) return undefined;

  const [plan] = await database
    .select({ id: plans.id })
    .from(plans)
    .where(
      or(
        eq(plans.stripePriceIdMonthly, stripePriceId),
        eq(plans.stripePriceIdAnnual, stripePriceId),
      ),
    )
    .limit(1);

  if (plan?.id) return plan.id;

  const activePlans = await database
    .select({ id: plans.id, slug: plans.slug })
    .from(plans)
    .where(eq(plans.active, true));

  return activePlans.find(
    (activePlan) =>
      process.env[stripePriceEnvKey(activePlan.slug, 'monthly')] === stripePriceId ||
      process.env[stripePriceEnvKey(activePlan.slug, 'annual')] === stripePriceId,
  )?.id;
}
