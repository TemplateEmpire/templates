import { db, type AppDatabase } from '@/lib/db';
import {
  markBookingPaid,
  markBookingPaymentFailed,
  markBookingRefundedByPaymentIntent,
} from '@/lib/booking/service';
import { logger } from '@/lib/logger';

type TransactionCallback = Parameters<AppDatabase['transaction']>[0];
type BookingWebhookTransaction = Parameters<TransactionCallback>[0];
type BookingWebhookDatabase = AppDatabase | BookingWebhookTransaction;

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

export async function handleBookingStripeWebhook(
  eventType: string,
  data: Record<string, unknown>,
  database: BookingWebhookDatabase = db,
): Promise<void> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;

  if (!stripeKey) {
    logger.info({ eventType, dataKeys: Object.keys(data) }, 'Stripe booking webhook skipped because Stripe is not configured');
    return;
  }

  switch (eventType) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': {
      const metadata = data.metadata as Record<string, unknown> | undefined;
      const bookingId = readString(metadata?.bookingId);

      if (!bookingId) {
        logger.info({ checkoutSessionId: data.id, eventType }, 'Stripe checkout session did not reference a booking');
        return;
      }

      if (eventType === 'checkout.session.completed' && data.payment_status !== 'paid') {
        logger.info(
          { bookingId, checkoutSessionId: data.id, paymentStatus: data.payment_status },
          'Stripe checkout session completed before booking payment settled',
        );
        return;
      }

      await markBookingPaid(
        bookingId,
        {
          stripeCheckoutSessionId: readString(data.id),
          stripePaymentIntentId: readString(data.payment_intent),
        },
        database,
      );

      logger.info({ bookingId, checkoutSessionId: data.id }, 'Stripe checkout completed for booking');
      return;
    }

    case 'checkout.session.async_payment_failed': {
      const bookingId = readString((data.metadata as Record<string, unknown> | undefined)?.bookingId);
      if (bookingId) await markBookingPaymentFailed(bookingId, database);
      logger.warn({ checkoutSessionId: data.id, bookingId }, 'Stripe async payment failed for booking');
      return;
    }

    case 'checkout.session.expired': {
      const bookingId = readString((data.metadata as Record<string, unknown> | undefined)?.bookingId);
      if (bookingId) {
        await markBookingPaymentFailed(
          bookingId,
          database,
          'Stripe Checkout session expired before payment.',
        );
      }
      logger.info({ checkoutSessionId: data.id, bookingId }, 'Stripe checkout session expired for booking');
      return;
    }

    case 'charge.refunded': {
      const paymentIntentId = readString(data.payment_intent);
      if (paymentIntentId) await markBookingRefundedByPaymentIntent(paymentIntentId, database);
      logger.info({ chargeId: data.id, paymentIntentId }, 'Stripe refund event processed for booking');
      return;
    }

    default:
      logger.info({ eventType }, 'Stripe booking webhook event ignored');
  }
}
