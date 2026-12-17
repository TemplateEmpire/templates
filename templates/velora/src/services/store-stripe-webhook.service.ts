import { db, type AppDatabase } from '@/lib/db';
import { getOrder, markStoreOrderPaid, releaseStoreOrderHold } from '@/lib/commerce/service';
import { logger } from '@/lib/logger';

type TransactionCallback = Parameters<AppDatabase['transaction']>[0];
type StoreWebhookTransaction = Parameters<TransactionCallback>[0];
type StoreWebhookDatabase = AppDatabase | StoreWebhookTransaction;

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

export async function handleStoreStripeWebhook(
  eventType: string,
  data: Record<string, unknown>,
  database: StoreWebhookDatabase = db,
): Promise<void> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;

  if (!stripeKey) {
    logger.info({ eventType, dataKeys: Object.keys(data) }, 'Stripe store webhook event skipped because Stripe is not configured');
    return;
  }

  switch (eventType) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': {
      const metadata = data.metadata as Record<string, unknown> | undefined;
      const storeOrderId = readString(metadata?.storeOrderId);

      if (!storeOrderId) {
        logger.info({ eventId: data.id, eventType }, 'Stripe checkout session did not reference a store order');
        return;
      }

      if (eventType === 'checkout.session.completed' && data.payment_status !== 'paid') {
        logger.info(
          { storeOrderId, checkoutSessionId: data.id, paymentStatus: data.payment_status },
          'Stripe checkout session completed before payment settled',
        );
        return;
      }

      const order = await getOrder(storeOrderId, database);
      if (!order) {
        logger.warn({ storeOrderId, checkoutSessionId: data.id }, 'Stripe checkout referenced an unknown store order');
        return;
      }
      const stripeAmount = typeof data.amount_total === 'number' ? data.amount_total : undefined;
      const stripeCurrency = readString(data.currency)?.toUpperCase();
      if (stripeAmount !== order.totalCents || stripeCurrency !== 'USD') {
        logger.error(
          {
            storeOrderId,
            checkoutSessionId: data.id,
            stripeAmount,
            stripeCurrency,
            expectedAmount: order.totalCents,
            expectedCurrency: 'USD',
          },
          'Stripe checkout amount does not match local store order',
        );
        return;
      }
      if (order.status === 'pending_payment' && readString(data.id) !== order.stripeCheckoutSessionId) {
        logger.error(
          { storeOrderId, checkoutSessionId: data.id, expectedCheckoutSessionId: order.stripeCheckoutSessionId },
          'Stripe checkout session does not match local store order',
        );
        return;
      }

      await markStoreOrderPaid(
        storeOrderId,
        {
          stripeCheckoutSessionId: readString(data.id),
          stripePaymentIntentId: readString(data.payment_intent),
        },
        database,
      );

      logger.info({ storeOrderId, checkoutSessionId: data.id }, 'Stripe checkout completed for store order');
      return;
    }

    case 'checkout.session.async_payment_failed':
    case 'checkout.session.expired': {
      const storeOrderId = readString((data.metadata as Record<string, unknown> | undefined)?.storeOrderId);
      let holdReleased = false;
      if (storeOrderId) {
        const releaseResult = await releaseStoreOrderHold(storeOrderId, eventType, database);
        holdReleased = releaseResult?.released === true;
      }
      logger.warn(
        {
          checkoutSessionId: data.id,
          storeOrderId,
        },
        holdReleased
          ? 'Stripe checkout did not complete; released pending store order hold'
          : 'Stripe checkout did not complete; no pending store order hold was released',
      );
      return;
    }

    default:
      logger.info({ eventType }, 'Stripe store webhook event ignored');
  }
}
