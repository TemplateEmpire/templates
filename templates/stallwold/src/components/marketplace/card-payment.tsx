'use client';

import { useState, type FormEvent } from 'react';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { CreditCard, LockKeyhole } from 'lucide-react';

export type CardPaymentOutcome = 'succeeded' | 'processing';

type CardPaymentProps = {
  publishableKey: string;
  clientSecret: string;
  orderNumber: string;
  amountLabel: string;
  onPaid: (outcome: CardPaymentOutcome) => void;
};

// loadStripe adds the Stripe.js script to the page. Keep one copy per key so
// a second order does not load the script again.
const stripeByKey = new Map<string, Promise<Stripe | null>>();

function getStripe(publishableKey: string): Promise<Stripe | null> {
  const existing = stripeByKey.get(publishableKey);
  if (existing) return existing;
  const created = loadStripe(publishableKey);
  stripeByKey.set(publishableKey, created);
  return created;
}

/**
 * Takes the card for an order whose PaymentIntent the server has already
 * created (POST /api/marketplace/checkout). Stripe's Payment Element collects
 * the card details in its own frame, so card numbers never reach this app.
 * The order is marked paid by the payment_intent.succeeded webhook, not here.
 */
export function CardPayment({ publishableKey, clientSecret, orderNumber, amountLabel, onPaid }: CardPaymentProps) {
  // Rendered only after the visitor places an order, never on the server, so
  // reading the theme here cannot cause a hydration mismatch.
  const [theme] = useState<'night' | 'stripe'>(() => (
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'night' : 'stripe'
  ));

  return (
    <Elements
      stripe={getStripe(publishableKey)}
      options={{ clientSecret, appearance: { theme }, loader: 'auto' }}
    >
      <PaymentForm orderNumber={orderNumber} amountLabel={amountLabel} onPaid={onPaid} />
    </Elements>
  );
}

function PaymentForm({
  orderNumber,
  amountLabel,
  onPaid,
}: Pick<CardPaymentProps, 'orderNumber' | 'amountLabel' | 'onPaid'>) {
  const stripe = useStripe();
  const elements = useElements();
  const [isReady, setIsReady] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!stripe || !elements) return;

    setIsPaying(true);
    setError(null);

    // Card payments finish on this page. Payment methods that send the buyer
    // to their bank come back here, and the storefront reads the result.
    const returnUrl = new URL(window.location.pathname, window.location.origin);
    returnUrl.searchParams.set('order', orderNumber);

    try {
      const result = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
        confirmParams: { return_url: returnUrl.toString() },
      });

      if (result.error) {
        setError(result.error.message ?? 'Your payment did not go through. Please try again.');
        return;
      }

      const status = result.paymentIntent.status;
      if (status === 'succeeded' || status === 'processing') {
        onPaid(status);
        return;
      }
      setError('Your payment did not go through. Please try again or use another card.');
    } catch {
      setError('Your payment could not be sent. Check your connection and try again.');
    } finally {
      setIsPaying(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-labelledby="card-payment-heading" className="grid gap-4">
      <div>
        <h3 id="card-payment-heading" className="text-base font-semibold text-foreground">
          Pay for order {orderNumber}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Your order is saved. Enter your card details to pay {amountLabel}.
        </p>
      </div>
      <PaymentElement
        onReady={() => setIsReady(true)}
        onLoadError={() => setError('The payment form could not load. Refresh the page to try again. Your order is saved.')}
        options={{ layout: 'tabs' }}
      />
      <button
        type="submit"
        disabled={!stripe || !elements || !isReady || isPaying}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
      >
        <CreditCard className="size-4" aria-hidden="true" />
        {isPaying ? 'Paying...' : `Pay ${amountLabel}`}
      </button>
      {error && (
        <p className="text-sm font-medium text-destructive" role="alert">{error}</p>
      )}
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <LockKeyhole className="size-3.5" aria-hidden="true" />
        Card details go straight to Stripe and are never stored here.
      </p>
    </form>
  );
}
