/**
 * Stripe Connect destination-charge checkout (Phase 3.3 marketplace shim).
 *
 * Active only when SITE_CONFIG.commerce.mode is marketplace.
 * Subscription billing is not shipped in Marketplace.
 *
 * Returns `{ clientSecret, paymentIntentId, publishableKey }`. The storefront
 * passes the client secret to Stripe's Payment Element to take the card
 * (src/components/marketplace/card-payment.tsx). publishableKey is null when
 * Stripe is not set up and the PaymentIntent is a local stand-in, so the
 * storefront knows there is no card to take.
 *
 * Auth: gated by `commerce.requireAccount`. Marketplace sets requireAccount=true
 * (marketplace buyers must have an account so they can dispute / refund);
 * the gate falls through to the same `requireSession` / `getSession` shape
 * as the standard checkout route.
 */
import { NextRequest } from 'next/server';
import { notFound } from 'next/navigation';
import { requireSession, getSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { marketplaceCheckoutSchema } from '@/validators/marketplace.schema';
import {
  createPaymentIntentWithSplit,
  getConnectAccountByStripeId,
} from '@/services/stripe-connect.service';
import { getCheckoutIntentDetailsForOrder } from '@/services/marketplace.service';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { SITE_CONFIG } from '@/lib/site-config';
import { AppError } from '@/lib/errors';
import { env } from '@/lib/env';

const DEMO_INTENT_PREFIX = 'pi_demo_';

export async function POST(request: NextRequest) {
  if (!SITE_CONFIG.commerce.enabled) notFound();
  // Mode mismatch: only marketplace templates serve this endpoint.
  if (SITE_CONFIG.commerce.mode !== 'marketplace') notFound();

  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.marketplacePayment, 'marketplace:checkout');
    if (limited) return limited;

    const requireAccount = SITE_CONFIG.commerce.requireAccount;
    const sessionUser = requireAccount
      ? await requireSession(request)
      : await getSession(request);

    const body = await request.json();
    const input = marketplaceCheckoutSchema.parse(body);
    const checkout = await getCheckoutIntentDetailsForOrder(
      input.orderId,
      sessionUser?.userId ?? null,
    );

    if (checkout.applicationFeeAmount >= checkout.amount) {
      throw new AppError(
        'INVALID_FEE',
        'applicationFeeAmount must be less than amount',
        422,
      );
    }

    // Verify the order-derived destination account is known and charges-enabled.
    const connectAccount = await getConnectAccountByStripeId(checkout.vendorAccountId);
    if (!connectAccount) {
      throw new AppError('UNKNOWN_VENDOR', 'This seller could not be found', 404);
    }
    if (!connectAccount.chargesEnabled) {
      throw new AppError(
        'VENDOR_NOT_READY',
        'This seller has not finished setting up payments yet, so their items cannot be bought right now',
        422,
      );
    }

    const intent = await createPaymentIntentWithSplit({
      amount: checkout.amount,
      currency: checkout.currency,
      vendorAccountId: checkout.vendorAccountId,
      applicationFeeAmount: checkout.applicationFeeAmount,
      metadata: {
        orderId: checkout.orderId,
        orderNumber: checkout.orderNumber,
        ...(sessionUser?.userId ? { buyerUserId: sessionUser.userId } : {}),
        sellerId: checkout.sellerId,
        vendorAccountId: checkout.vendorAccountId,
      },
    });

    const isDemoIntent = intent.paymentIntentId.startsWith(DEMO_INTENT_PREFIX);
    const publishableKey = env.STRIPE_PUBLISHABLE_KEY.trim();

    return jsonResponse({
      clientSecret: intent.clientSecret,
      publishableKey: !isDemoIntent && publishableKey ? publishableKey : null,
      paymentIntentId: intent.paymentIntentId,
      amount: intent.amount,
      currency: intent.currency,
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
