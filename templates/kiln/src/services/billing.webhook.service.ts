import { v4 as uuidv4 } from 'uuid';
import { db } from '@/lib/db';
import { plans, subscriptions, invoices, disputes } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { logger } from '@/lib/logger';
import { env } from '@/lib/env';
import type { UserWebhookDispatch } from './user-webhook-delivery.service';
import { sendDisputeAdminAlertEmail, sendTrialEndingEmail } from './billing-email.service';
import {
  addBillingPeriod,
  findLocalPlanIdByStripePrice,
  isoFromStripeSeconds,
  withBillingTransaction,
  type BillingDatabase,
} from './billing.webhook.helpers';

type StripeSubscriptionItem = {
  price?: { id?: string };
};

const BILLING_CURRENCY = 'usd';

function extractSubscriptionPriceId(data: Record<string, unknown>): string | undefined {
  const items = data.items as { data?: StripeSubscriptionItem[] } | undefined;
  const itemPriceId = items?.data?.find((item) => item.price?.id)?.price?.id;
  const legacyPlan = data.plan as { id?: string } | undefined;
  return itemPriceId ?? legacyPlan?.id;
}

function isPaidCheckout(paymentStatus: unknown): boolean {
  return paymentStatus === 'paid' || paymentStatus === 'no_payment_required';
}

function normaliseSubscriptionStatus(status: string | undefined): string | undefined {
  return status === 'canceled' ? 'cancelled' : status;
}

function subscriptionCreatedDispatchType(
  status: string | undefined,
): 'subscription.created' | 'subscription.updated' {
  return status === 'active' || status === 'trialing'
    ? 'subscription.created'
    : 'subscription.updated';
}

function expectedPlanAmountCents(
  plan: { priceMonthlyCents: number; priceAnnualCents: number },
  interval: string | undefined,
): number {
  return interval === 'annual' ? plan.priceAnnualCents : plan.priceMonthlyCents;
}

/**
 * Handle a Stripe webhook event.
 *
 * In demo/dev mode (no STRIPE_SECRET_KEY) this simply logs the event.
 * In production it updates subscription status, creates invoice records, etc.
 *
 * Split out of billing.service.ts so checkout orchestration and webhook
 * reconciliation remain independently readable.
 */
export async function handleWebhookEvent(
  eventType: string,
  data: Record<string, unknown>,
  database: BillingDatabase = db,
): Promise<UserWebhookDispatch[]> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const demoMode = env.DEMO_MODE;
  const isProduction = env.NODE_ENV === 'production';

  if (isProduction && (!stripeKey || demoMode)) {
    throw new Error('Stripe webhook handler is not configured for production');
  }

  if (!stripeKey || demoMode) {
    logger.info(
      { eventType, dataKeys: Object.keys(data) },
      'Stripe webhook event (demo mode -- no-op)',
    );
    return [];
  }

  const now = new Date().toISOString();

  switch (eventType) {
    case 'checkout.session.completed': {
      const customerId = data.customer as string | undefined;
      const subscriptionId = data.subscription as string | undefined;
      const metadata = data.metadata as Record<string, string> | undefined;
      const userId = metadata?.userId;
      const checkoutPlanId = metadata?.planId;
      const interval = metadata?.interval;
      const checkoutPriceId = metadata?.priceId;
      const localPlanId = await findLocalPlanIdByStripePrice(database, checkoutPriceId);
      const paymentStatus = data.payment_status as string | undefined;
      const amountTotal = data.amount_total as number | undefined;
      const currency = (data.currency as string | undefined)?.toLowerCase();
      const nextStatus = isPaidCheckout(paymentStatus) ? 'active' : 'incomplete';
      const fallbackPeriodStart = now;
      const fallbackPeriodEnd = addBillingPeriod(fallbackPeriodStart, interval);
      let dispatchPeriodStart = fallbackPeriodStart;
      let dispatchPeriodEnd = fallbackPeriodEnd;
      let shouldDispatchCreated = true;

      if (!userId || !subscriptionId || !checkoutPlanId) {
        throw new Error(
          'checkout.session.completed missing userId, planId, or subscription metadata',
        );
      }
      if (checkoutPriceId && !localPlanId) {
        throw new Error(`Stripe checkout references unknown local price: ${checkoutPriceId}`);
      }
      if (localPlanId && localPlanId !== checkoutPlanId) {
        throw new Error(`Stripe checkout metadata plan does not match price: ${checkoutPlanId}`);
      }

      // Upsert subscription record (wrapped in transaction to prevent TOCTOU race).
      // Unknown/missing plans throw so the outer Stripe event transaction rolls back
      // and Stripe retries instead of committing an idempotency row for a no-op.
      await withBillingTransaction(database, async (tx) => {
        const [checkoutPlan] = await tx
          .select({
            id: plans.id,
            priceMonthlyCents: plans.priceMonthlyCents,
            priceAnnualCents: plans.priceAnnualCents,
          })
          .from(plans)
          .where(eq(plans.id, checkoutPlanId))
          .limit(1);
        if (!checkoutPlan) {
          throw new Error(`Stripe checkout references unknown local plan: ${checkoutPlanId}`);
        }
        const expectedAmount = expectedPlanAmountCents(checkoutPlan, interval);
        if (typeof amountTotal === 'number' && amountTotal !== expectedAmount) {
          throw new Error(`Stripe checkout amount does not match local plan: ${amountTotal}`);
        }
        if (currency && currency !== BILLING_CURRENCY) {
          throw new Error(`Stripe checkout currency does not match local plan: ${currency}`);
        }

        const [existing] = await tx
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.userId, userId))
          .limit(1);

        if (existing) {
          shouldDispatchCreated = existing.stripeSubscriptionId !== subscriptionId;
          dispatchPeriodStart = existing.currentPeriodStart ?? fallbackPeriodStart;
          dispatchPeriodEnd = existing.currentPeriodEnd ?? fallbackPeriodEnd;
          await tx
            .update(subscriptions)
            .set({
              stripeSubscriptionId: subscriptionId,
              stripeCustomerId: customerId ?? existing.stripeCustomerId,
              status: nextStatus,
              planId: checkoutPlanId,
              currentPeriodStart: dispatchPeriodStart,
              currentPeriodEnd: dispatchPeriodEnd,
              updatedAt: now,
            })
            .where(eq(subscriptions.userId, userId));
        } else {
          await tx.insert(subscriptions).values({
            id: uuidv4(),
            userId,
            planId: checkoutPlanId,
            stripeSubscriptionId: subscriptionId,
            stripeCustomerId: customerId ?? null,
            status: nextStatus,
            currentPeriodStart: fallbackPeriodStart,
            currentPeriodEnd: fallbackPeriodEnd,
            createdAt: now,
            updatedAt: now,
          });
        }
      });
      logger.info({ customerId, subscriptionId }, 'checkout.session.completed processed');
      if (!shouldDispatchCreated || nextStatus !== 'active') {
        return [];
      }
      return [
        {
          userId,
          eventType: 'subscription.created',
          data: {
            subscriptionId,
            customerId,
            planId: checkoutPlanId,
            interval,
            periodStart: dispatchPeriodStart,
            periodEnd: dispatchPeriodEnd,
          },
        },
      ];
    }

    case 'invoice.paid': {
      const customerId = data.customer as string | undefined;
      const invoiceId = data.id as string | undefined;
      const amountPaid = data.amount_paid as number | undefined;
      const currency = ((data.currency as string | undefined) ?? BILLING_CURRENCY).toLowerCase();
      const invoicePdf = data.invoice_pdf as string | undefined;
      const periodStart = data.period_start as number | undefined;
      const periodEnd = data.period_end as number | undefined;

      if (!customerId || !invoiceId) {
        throw new Error('invoice.paid missing customer or invoice id');
      }
      if (currency !== BILLING_CURRENCY) {
        throw new Error(`invoice.paid currency does not match local plan: ${currency}`);
      }

      const [sub] = await database
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.stripeCustomerId, customerId))
        .limit(1);

      if (!sub) {
        throw new Error(`invoice.paid references unknown Stripe customer: ${customerId}`);
      }

      let invoiceRecorded = false;
      let activatedPendingSubscription = false;
      // Idempotency guard -- wrapped in transaction to prevent TOCTOU race on duplicate webhook delivery.
      await withBillingTransaction(database, async (tx) => {
        const [existing] = await tx
          .select({ id: invoices.id, status: invoices.status })
          .from(invoices)
          .where(eq(invoices.stripeInvoiceId, invoiceId))
          .limit(1);

        if (existing) {
          if (existing.status === 'paid') {
            logger.info({ invoiceId }, 'invoice.paid already processed -- skipping');
            return;
          }

          await tx
            .update(invoices)
            .set({
              amountCents: amountPaid ?? 0,
              currency,
              status: 'paid',
              invoicePdfUrl: invoicePdf ?? null,
              periodStart: periodStart ? new Date(periodStart * 1000).toISOString() : now,
              periodEnd: periodEnd ? new Date(periodEnd * 1000).toISOString() : now,
            })
            .where(eq(invoices.id, existing.id));

          if (sub.status === 'incomplete' || sub.status === 'past_due' || sub.status === 'unpaid') {
            const activated = await tx
              .update(subscriptions)
              .set({
                status: 'active',
                currentPeriodStart: isoFromStripeSeconds(periodStart) ?? sub.currentPeriodStart,
                currentPeriodEnd: isoFromStripeSeconds(periodEnd) ?? sub.currentPeriodEnd,
                updatedAt: now,
              })
              .where(eq(subscriptions.id, sub.id))
              .returning({ id: subscriptions.id });
            if (activated.length === 0) {
              throw new Error(`invoice.paid could not reactivate local subscription: ${sub.id}`);
            }
          }

          invoiceRecorded = true;
          return;
        }

        await tx.insert(invoices).values({
          id: uuidv4(),
          userId: sub.userId,
          stripeInvoiceId: invoiceId,
          amountCents: amountPaid ?? 0,
          currency,
          status: 'paid',
          invoicePdfUrl: invoicePdf ?? null,
          periodStart: periodStart ? new Date(periodStart * 1000).toISOString() : now,
          periodEnd: periodEnd ? new Date(periodEnd * 1000).toISOString() : now,
          createdAt: now,
        });
        if (sub.status === 'incomplete') {
          const activated = await tx
            .update(subscriptions)
            .set({
              status: 'active',
              currentPeriodStart: isoFromStripeSeconds(periodStart) ?? sub.currentPeriodStart,
              currentPeriodEnd: isoFromStripeSeconds(periodEnd) ?? sub.currentPeriodEnd,
              updatedAt: now,
            })
            .where(eq(subscriptions.id, sub.id))
            .returning({ id: subscriptions.id });
          if (activated.length === 0) {
            throw new Error(`invoice.paid could not activate local subscription: ${sub.id}`);
          }
          activatedPendingSubscription = true;
        }
        invoiceRecorded = true;
      });
      logger.info({ invoiceId, customerId }, 'invoice.paid processed');
      if (invoiceRecorded) {
        return [
          {
            userId: sub.userId,
            eventType: 'invoice.paid',
            data: {
              invoiceId,
              amountCents: amountPaid ?? 0,
              currency,
              periodStart: isoFromStripeSeconds(periodStart) ?? now,
              periodEnd: isoFromStripeSeconds(periodEnd) ?? now,
            },
          },
          ...(activatedPendingSubscription && sub.stripeSubscriptionId
            ? [
                {
                  userId: sub.userId,
                  eventType: 'subscription.created' as const,
                  data: {
                    subscriptionId: sub.stripeSubscriptionId,
                    customerId,
                    planId: sub.planId,
                    periodStart: isoFromStripeSeconds(periodStart) ?? sub.currentPeriodStart,
                    periodEnd: isoFromStripeSeconds(periodEnd) ?? sub.currentPeriodEnd,
                  },
                },
              ]
            : []),
        ];
      }
      break;
    }

    case 'invoice.payment_failed': {
      const customerId = data.customer as string | undefined;
      const invoiceId = data.id as string | undefined;
      const amountCents =
        (data.amount_due as number | undefined) ??
        (data.amount_remaining as number | undefined) ??
        (data.amount_paid as number | undefined) ??
        0;
      const currency = ((data.currency as string | undefined) ?? BILLING_CURRENCY).toLowerCase();
      const invoicePdf = data.invoice_pdf as string | undefined;
      const periodStart = data.period_start as number | undefined;
      const periodEnd = data.period_end as number | undefined;
      const created = data.created as number | undefined;
      const invoiceStatus = (data.status as string | undefined) ?? 'payment_failed';

      if (!customerId) {
        throw new Error('invoice.payment_failed missing customer id');
      }
      if (currency !== BILLING_CURRENCY) {
        throw new Error(`invoice.payment_failed currency does not match local plan: ${currency}`);
      }
      const [sub] = await database
        .select({ id: subscriptions.id, userId: subscriptions.userId })
        .from(subscriptions)
        .where(eq(subscriptions.stripeCustomerId, customerId))
        .limit(1);
      if (!sub) {
        throw new Error(`invoice.payment_failed references unknown Stripe customer: ${customerId}`);
      }

      await withBillingTransaction(database, async (tx) => {
        const updated = await tx
          .update(subscriptions)
          .set({ status: 'past_due', updatedAt: now })
          .where(eq(subscriptions.stripeCustomerId, customerId))
          .returning({ id: subscriptions.id });
        if (updated.length === 0) {
          throw new Error(`invoice.payment_failed could not update local subscription: ${sub.id}`);
        }

        if (!invoiceId) return;

        const [existing] = await tx
          .select({ id: invoices.id })
          .from(invoices)
          .where(eq(invoices.stripeInvoiceId, invoiceId))
          .limit(1);
        if (existing) return;

        await tx.insert(invoices).values({
          id: uuidv4(),
          userId: sub.userId,
          stripeInvoiceId: invoiceId,
          amountCents,
          currency,
          status: invoiceStatus,
          invoicePdfUrl: invoicePdf ?? null,
          periodStart: isoFromStripeSeconds(periodStart) ?? now,
          periodEnd: isoFromStripeSeconds(periodEnd) ?? now,
          createdAt: isoFromStripeSeconds(created) ?? now,
        });
      });
      logger.warn({ customerId }, 'invoice.payment_failed processed');
      break;
    }

    case 'customer.subscription.updated': {
      const subscriptionId = data.id as string | undefined;
      const status = data.status as string | undefined;
      const normalisedStatus = normaliseSubscriptionStatus(status);
      const currentPeriodStart = data.current_period_start as number | undefined;
      const currentPeriodEnd = data.current_period_end as number | undefined;
      const cancelAtPeriodEnd = data.cancel_at_period_end as boolean | undefined;
      const cancelAt = isoFromStripeSeconds(data.cancel_at);
      const canceledAt = isoFromStripeSeconds(data.canceled_at);
      const periodEndIso = isoFromStripeSeconds(currentPeriodEnd);
      const stripePriceId = extractSubscriptionPriceId(data);
      const localPlanId = await findLocalPlanIdByStripePrice(database, stripePriceId);

      if (!subscriptionId) {
        throw new Error('customer.subscription.updated missing subscription id');
      }

      const [sub] = await database
        .select({ userId: subscriptions.userId, planId: subscriptions.planId })
        .from(subscriptions)
        .where(eq(subscriptions.stripeSubscriptionId, subscriptionId))
        .limit(1);
      if (!sub) {
        throw new Error(
          `customer.subscription.updated references unknown subscription: ${subscriptionId}`,
        );
      }
      if (stripePriceId && !localPlanId) {
        throw new Error(
          `Stripe subscription update references unknown local price: ${stripePriceId}`,
        );
      }
      const updates: Record<string, unknown> = { updatedAt: now };
      if (normalisedStatus) updates.status = normalisedStatus;
      if (currentPeriodStart)
        updates.currentPeriodStart = new Date(currentPeriodStart * 1000).toISOString();
      if (periodEndIso) updates.currentPeriodEnd = periodEndIso;
      if (localPlanId) updates.planId = localPlanId;
      let cancellationChanged = false;
      if (normalisedStatus === 'cancelled') {
        updates.cancelledAt = canceledAt ?? cancelAt ?? periodEndIso ?? now;
        cancellationChanged = true;
      } else if (cancelAtPeriodEnd === true) {
        updates.cancelledAt = cancelAt ?? periodEndIso ?? null;
        cancellationChanged = true;
      } else if (
        cancelAtPeriodEnd === false ||
        data.cancel_at === null ||
        data.canceled_at === null
      ) {
        updates.cancelledAt = null;
        cancellationChanged = true;
      }
      if (
        !status &&
        !currentPeriodStart &&
        !currentPeriodEnd &&
        !localPlanId &&
        !cancellationChanged
      ) {
        throw new Error('customer.subscription.updated has no actionable fields');
      }

      const updated = await database
        .update(subscriptions)
        .set(updates)
        .where(eq(subscriptions.stripeSubscriptionId, subscriptionId))
        .returning({ id: subscriptions.id });
      if (updated.length === 0) {
        throw new Error(
          `customer.subscription.updated failed to update subscription: ${subscriptionId}`,
        );
      }
      logger.info(
        { subscriptionId, status: normalisedStatus },
        'customer.subscription.updated processed',
      );
      return [
        {
          userId: sub.userId,
          eventType: 'subscription.updated',
          data: {
            subscriptionId,
            status: normalisedStatus,
            planId: localPlanId ?? sub.planId,
            currentPeriodStart: isoFromStripeSeconds(currentPeriodStart),
            currentPeriodEnd: periodEndIso,
            cancelledAt: cancellationChanged ? updates.cancelledAt : undefined,
          },
        },
      ];
    }

    case 'customer.subscription.deleted': {
      const subscriptionId = data.id as string | undefined;

      if (!subscriptionId) {
        throw new Error('customer.subscription.deleted missing subscription id');
      }

      const [sub] = await database
        .select({ userId: subscriptions.userId })
        .from(subscriptions)
        .where(eq(subscriptions.stripeSubscriptionId, subscriptionId))
        .limit(1);
      if (!sub) {
        throw new Error(
          `customer.subscription.deleted references unknown subscription: ${subscriptionId}`,
        );
      }

      const updated = await database
        .update(subscriptions)
        .set({ status: 'cancelled', cancelledAt: now, updatedAt: now })
        .where(eq(subscriptions.stripeSubscriptionId, subscriptionId))
        .returning({ id: subscriptions.id });
      if (updated.length === 0) {
        throw new Error(
          `customer.subscription.deleted failed to update subscription: ${subscriptionId}`,
        );
      }
      logger.info({ subscriptionId }, 'customer.subscription.deleted processed');
      return [
        {
          userId: sub.userId,
          eventType: 'subscription.cancelled',
          data: { subscriptionId, cancelledAt: now },
        },
      ];
    }

    // invoice.payment_succeeded is the canonical event name for subscription invoice
    // payments. invoice.paid fires for both auto-charged invoices and manually-marked-paid
    // ones -- we treat them the same way.
    case 'invoice.payment_succeeded': {
      // Delegate to invoice.paid branch by re-dispatching.
      return handleWebhookEvent('invoice.paid', data, database);
    }

    // Subscription lifecycle: created event fires before checkout.session.completed in
    // some flows (e.g. admin-created subscriptions). Best-effort insert so we don't
    // miss subscriptions that didn't come through checkout.
    case 'customer.subscription.created': {
      const subscriptionId = data.id as string | undefined;
      const customerId = data.customer as string | undefined;
      const status = data.status as string | undefined;
      const nextStatus = normaliseSubscriptionStatus(status) ?? 'incomplete';
      const metadata = data.metadata as Record<string, string> | undefined;
      const stripePriceId = extractSubscriptionPriceId(data);
      const localPlanId = await findLocalPlanIdByStripePrice(database, stripePriceId);
      const periodStart = isoFromStripeSeconds(data.current_period_start) ?? now;
      const periodEnd =
        isoFromStripeSeconds(data.current_period_end) ??
        addBillingPeriod(periodStart, metadata?.interval);
      if (!subscriptionId || !customerId) {
        throw new Error('customer.subscription.created missing subscription or customer id');
      }
      if (stripePriceId && !localPlanId) {
        throw new Error(
          `Stripe subscription create references unknown local price: ${stripePriceId}`,
        );
      }
      if (stripePriceId && localPlanId && metadata?.planId && metadata.planId !== localPlanId) {
        throw new Error(
          `Stripe subscription metadata plan does not match price: ${metadata.planId}`,
        );
      }
      // Upsert-like guard: if we already have this subscription (from checkout.session.completed),
      // skip. Otherwise record it under any existing user who matches the stripe_customer_id.
      const [existing] = await database
        .select({ id: subscriptions.id })
        .from(subscriptions)
        .where(eq(subscriptions.stripeSubscriptionId, subscriptionId))
        .limit(1);
      if (existing) {
        logger.info(
          { subscriptionId },
          'customer.subscription.created -- already tracked, skipping',
        );
        break;
      }
      const [customerSubscription] = await database
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.stripeCustomerId, customerId))
        .limit(1);
      if (customerSubscription) {
        const updated = await database
          .update(subscriptions)
          .set({
            stripeSubscriptionId: subscriptionId,
            planId: localPlanId ?? customerSubscription.planId,
            status: nextStatus,
            currentPeriodStart: periodStart,
            currentPeriodEnd: periodEnd,
            updatedAt: now,
          })
          .where(eq(subscriptions.id, customerSubscription.id))
          .returning({ id: subscriptions.id });
        if (updated.length === 0) {
          throw new Error(
            `customer.subscription.created could not update local subscription: ${customerSubscription.id}`,
          );
        }
        logger.info(
          { subscriptionId, customerId, status },
          'customer.subscription.created recorded',
        );
        return [
          {
            userId: customerSubscription.userId,
            eventType: subscriptionCreatedDispatchType(nextStatus),
            data: {
              subscriptionId,
              customerId,
              status: nextStatus,
              planId: localPlanId ?? customerSubscription.planId,
              periodStart,
              periodEnd,
            },
          },
        ];
      }

      const userId = metadata?.userId;
      const planId = metadata?.planId;
      if (userId) {
        const [pendingUserSubscription] = await database
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.userId, userId))
          .limit(1);

        if (pendingUserSubscription) {
          const updated = await database
            .update(subscriptions)
            .set({
              stripeSubscriptionId: subscriptionId,
              stripeCustomerId: customerId,
              planId: localPlanId ?? planId ?? pendingUserSubscription.planId,
              status: nextStatus,
              currentPeriodStart: periodStart,
              currentPeriodEnd: periodEnd,
              updatedAt: now,
            })
            .where(eq(subscriptions.id, pendingUserSubscription.id))
            .returning({ id: subscriptions.id });
          if (updated.length === 0) {
            throw new Error(
              `customer.subscription.created could not update pending subscription: ${pendingUserSubscription.id}`,
            );
          }
          logger.info(
            { subscriptionId, customerId, userId, status },
            'customer.subscription.created updated pending checkout subscription',
          );
          return [
            {
              userId,
              eventType: subscriptionCreatedDispatchType(nextStatus),
              data: {
                subscriptionId,
                customerId,
                status: nextStatus,
                planId: localPlanId ?? planId ?? pendingUserSubscription.planId,
                periodStart,
                periodEnd,
              },
            },
          ];
        }
      }

      if (!userId || (!planId && !localPlanId)) {
        throw new Error('customer.subscription.created has no local user/plan mapping');
      }
      const [plan] = await database
        .select({ id: plans.id })
        .from(plans)
        .where(eq(plans.id, localPlanId ?? planId ?? ''))
        .limit(1);
      if (!plan) {
        throw new Error(
          `Stripe subscription references unknown local plan or price: ${planId ?? stripePriceId ?? 'missing'}`,
        );
      }
      await database.insert(subscriptions).values({
        id: uuidv4(),
        userId,
        planId: plan.id,
        stripeSubscriptionId: subscriptionId,
        stripeCustomerId: customerId,
        status: nextStatus,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        createdAt: now,
        updatedAt: now,
      });
      logger.info({ subscriptionId, customerId, status }, 'customer.subscription.created recorded');
      return [
        {
          userId,
          eventType: subscriptionCreatedDispatchType(nextStatus),
          data: {
            subscriptionId,
            customerId,
            status: nextStatus,
            planId: plan.id,
            periodStart,
            periodEnd,
          },
        },
      ];
    }

    // Trial-ending reminder: email the customer so they can add/confirm a payment
    // method (or cancel) before the trial converts. Fire-and-forget so SMTP latency
    // never blocks the webhook transaction; failures are logged, not retried.
    case 'customer.subscription.trial_will_end': {
      const subscriptionId = data.id as string | undefined;
      logger.info({ subscriptionId }, 'customer.subscription.trial_will_end');
      if (subscriptionId) {
        void sendTrialEndingEmail(subscriptionId).catch((err) => {
          logger.error({ err, subscriptionId }, 'Failed to send trial-ending email');
        });
      }
      break;
    }

    // Chargeback lifecycle. Persist a durable, queryable record (idempotent on
    // the Stripe dispute id) so the local row always tracks Stripe's status.
    // `created` is a time-boxed money event that pages support; `updated`/`closed`
    // (under_review -> won/lost) refresh the status in place without re-paging.
    case 'charge.dispute.created':
    case 'charge.dispute.updated':
    case 'charge.dispute.closed': {
      const disputeId = data.id as string | undefined;
      const chargeId = data.charge as string | undefined;
      const amountCents = typeof data.amount === 'number' ? data.amount : 0;
      const currency = ((data.currency as string | undefined) ?? BILLING_CURRENCY).toLowerCase();
      const reason = data.reason as string | undefined;
      const status = (data.status as string | undefined) ?? 'needs_response';
      const isNewDispute = eventType === 'charge.dispute.created';

      if (!disputeId) {
        logger.warn({ chargeId, eventType }, 'charge.dispute.* missing dispute id; skipping');
        break;
      }

      // Best-effort link to a local user via the charge's customer (present on
      // some API versions / expansions). The row persists either way.
      const customerId = data.customer as string | undefined;
      let userId: string | null = null;
      if (customerId) {
        const [sub] = await database
          .select({ userId: subscriptions.userId })
          .from(subscriptions)
          .where(eq(subscriptions.stripeCustomerId, customerId))
          .limit(1);
        userId = sub?.userId ?? null;
      }

      await database
        .insert(disputes)
        .values({
          id: uuidv4(),
          userId,
          stripeDisputeId: disputeId,
          stripeChargeId: chargeId ?? null,
          amountCents,
          currency,
          reason: reason ?? null,
          status,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: disputes.stripeDisputeId,
          set: { status, amountCents, updatedAt: now },
        });

      if (isNewDispute) {
        // New chargeback: high-severity log for monitoring/paging + email to support.
        logger.error(
          { disputeId, chargeId, amountCents, currency, reason, status, userId },
          'charge.dispute.created -- payment disputed; respond before the Stripe deadline',
        );
        const amountFormatted = `${(amountCents / 100).toFixed(2)} ${currency.toUpperCase()}`;
        void sendDisputeAdminAlertEmail({
          disputeId,
          chargeId,
          amountFormatted,
          reason,
          status,
          userId,
        }).catch((err) => {
          logger.error({ err, disputeId }, 'Failed to send dispute admin alert email');
        });
      } else {
        // Status change on an existing dispute (under_review/won/lost): recorded,
        // not re-paged — the "respond before deadline" alert only fires on create.
        logger.warn(
          { disputeId, status, userId, eventType },
          'charge.dispute lifecycle update recorded',
        );
      }
      break;
    }
    default:
      logger.info({ eventType }, 'Unhandled Stripe webhook event type');
  }
  return [];
}
