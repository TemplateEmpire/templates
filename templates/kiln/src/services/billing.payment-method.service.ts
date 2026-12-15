import { db } from '@/lib/db';
import { subscriptions } from '@/lib/db/schema';
import { and, eq } from 'drizzle-orm';
import { env } from '@/lib/env';
import { logger } from '@/lib/logger';
import { AppError } from '@/lib/errors';

const STRIPE_API = 'https://api.stripe.com/v1';

type StripeCard = { brand?: string; last4?: string; exp_month?: number; exp_year?: number };
type StripePaymentMethod = { card?: StripeCard };
type StripePaymentMethodRef = string | StripePaymentMethod | null | undefined;

export async function getPaymentMethod(userId: string): Promise<{
  paymentMethod: { brand: string; last4: string; expMonth: number; expYear: number } | null;
}> {
  if (env.DEMO_MODE) {
    if (env.NODE_ENV === 'production') {
      throw new AppError(
        'BILLING_NOT_CONFIGURED',
        'Billing payment method lookup is not configured for production demo mode.',
        503,
      );
    }

    const [sub] = await db
      .select({ id: subscriptions.id })
      .from(subscriptions)
      .where(and(eq(subscriptions.userId, userId), eq(subscriptions.status, 'active')))
      .limit(1);

    if (sub) {
      return {
        paymentMethod: { brand: 'visa', last4: '4242', expMonth: 12, expYear: 2027 },
      };
    }
    return { paymentMethod: null };
  }

  const [sub] = await db
    .select({
      stripeCustomerId: subscriptions.stripeCustomerId,
      stripeSubscriptionId: subscriptions.stripeSubscriptionId,
    })
    .from(subscriptions)
    .where(and(eq(subscriptions.userId, userId), eq(subscriptions.status, 'active')))
    .limit(1);

  if (!sub?.stripeCustomerId) {
    return { paymentMethod: null };
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    return { paymentMethod: null };
  }

  const defaultPaymentMethod =
    (sub.stripeSubscriptionId
      ? await fetchSubscriptionDefaultPaymentMethod(sub.stripeSubscriptionId, stripeKey)
      : null) ?? (await fetchCustomerDefaultPaymentMethod(sub.stripeCustomerId, stripeKey));

  if (defaultPaymentMethod) {
    return { paymentMethod: defaultPaymentMethod };
  }

  // Fallback for older Stripe customers that have cards attached but no default
  // payment method set. Default subscription/customer methods are preferred so
  // the billing page does not show an arbitrary first saved card.
  const res = await fetch(
    `${STRIPE_API}/customers/${encodeURIComponent(sub.stripeCustomerId)}/payment_methods?type=card&limit=1`,
    {
      headers: {
        Authorization: `Bearer ${stripeKey}`,
      },
    },
  );

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    logger.error({ status: res.status, error: err }, 'Stripe payment method lookup failed');
    return { paymentMethod: null };
  }

  const body = (await res.json()) as {
    data?: Array<{
      card?: { brand?: string; last4?: string; exp_month?: number; exp_year?: number };
    }>;
  };
  const card = body.data?.[0]?.card;

  if (!card?.brand || !card.last4 || !card.exp_month || !card.exp_year) {
    return { paymentMethod: null };
  }

  return {
    paymentMethod: cardToPublicPaymentMethod(card),
  };
}

async function fetchSubscriptionDefaultPaymentMethod(
  subscriptionId: string,
  stripeKey: string,
): Promise<{ brand: string; last4: string; expMonth: number; expYear: number } | null> {
  const body = await fetchStripeJson<{
    default_payment_method?: StripePaymentMethodRef;
  }>(
    `/subscriptions/${encodeURIComponent(subscriptionId)}?expand[]=default_payment_method`,
    stripeKey,
    'Stripe subscription payment method lookup failed',
  );

  return resolvePaymentMethodRef(body?.default_payment_method, stripeKey);
}

async function fetchCustomerDefaultPaymentMethod(
  customerId: string,
  stripeKey: string,
): Promise<{ brand: string; last4: string; expMonth: number; expYear: number } | null> {
  const body = await fetchStripeJson<{
    invoice_settings?: { default_payment_method?: StripePaymentMethodRef };
  }>(
    `/customers/${encodeURIComponent(customerId)}?expand[]=invoice_settings.default_payment_method`,
    stripeKey,
    'Stripe customer payment method lookup failed',
  );

  return resolvePaymentMethodRef(body?.invoice_settings?.default_payment_method, stripeKey);
}

async function resolvePaymentMethodRef(
  paymentMethod: StripePaymentMethodRef,
  stripeKey: string,
): Promise<{ brand: string; last4: string; expMonth: number; expYear: number } | null> {
  if (!paymentMethod) return null;

  if (typeof paymentMethod === 'string') {
    const body = await fetchStripeJson<StripePaymentMethod>(
      `/payment_methods/${encodeURIComponent(paymentMethod)}`,
      stripeKey,
      'Stripe payment method lookup failed',
    );
    return body?.card ? cardToPublicPaymentMethod(body.card) : null;
  }

  return paymentMethod.card ? cardToPublicPaymentMethod(paymentMethod.card) : null;
}

async function fetchStripeJson<T>(
  path: string,
  stripeKey: string,
  errorMessage: string,
): Promise<T | null> {
  const res = await fetch(`${STRIPE_API}${path}`, {
    headers: {
      Authorization: `Bearer ${stripeKey}`,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    logger.error({ status: res.status, error: err }, errorMessage);
    return null;
  }

  return (await res.json()) as T;
}

function cardToPublicPaymentMethod(
  card: StripeCard,
): { brand: string; last4: string; expMonth: number; expYear: number } | null {
  if (!card.brand || !card.last4 || !card.exp_month || !card.exp_year) {
    return null;
  }

  return {
    brand: card.brand,
    last4: card.last4,
    expMonth: card.exp_month,
    expYear: card.exp_year,
  };
}
