'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

type CheckoutLine = {
  productSlug: string;
  variantId?: string;
  quantity: number;
};

type CheckoutFormState = {
  email: string;
  name: string;
  line1: string;
  city: string;
  country: string;
  postalCode: string;
};

const initialForm: CheckoutFormState = {
  email: '',
  name: '',
  line1: '',
  city: '',
  country: 'GB',
  postalCode: '',
};

export function CheckoutSubmitButton({
  couponCode = '',
  lines,
}: {
  couponCode?: string;
  lines: CheckoutLine[];
}) {
  const router = useRouter();
  const [form, setForm] = useState<CheckoutFormState>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateField(field: keyof CheckoutFormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function placeOrder() {
    setSubmitting(true);
    setError(null);

    try {
      const trimmed = {
        email: form.email.trim(),
        name: form.name.trim(),
        line1: form.line1.trim(),
        city: form.city.trim(),
        country: form.country.trim().toUpperCase(),
        postalCode: form.postalCode.trim(),
        couponCode: couponCode.trim().toUpperCase(),
      };
      if (!trimmed.email || !trimmed.name || !trimmed.line1 || !trimmed.city || !trimmed.country || !trimmed.postalCode) {
        throw new Error('Enter your contact and shipping details before placing the order.');
      }

      const response = await fetch('/api/store/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lines,
          couponCode: trimmed.couponCode || undefined,
          customer: { email: trimmed.email, name: trimmed.name },
          shipping: {
            line1: trimmed.line1,
            city: trimmed.city,
            country: trimmed.country,
            postalCode: trimmed.postalCode,
          },
        }),
      });
      const payload = await response.json() as {
        data?: { id?: string; checkoutUrl?: string | null; orderAccessToken?: string };
        error?: { message?: string };
      };

      if (!response.ok || !payload.data?.id || !payload.data.orderAccessToken) {
        throw new Error(payload.error?.message ?? 'Could not place this order.');
      }

      if (payload.data.checkoutUrl) {
        window.location.assign(payload.data.checkoutUrl);
        return;
      }

      router.push(
        `/checkout/success?orderId=${encodeURIComponent(payload.data.id)}&orderAccessToken=${encodeURIComponent(payload.data.orderAccessToken)}`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not place this order.');
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-6 space-y-3">
      <div className="grid gap-3">
        <label htmlFor="checkout-email" className="grid gap-1 text-sm font-medium">
          Email
          <input
            id="checkout-email"
            className="w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => updateField('email', event.target.value)}
            required
          />
        </label>
        <label htmlFor="checkout-name" className="grid gap-1 text-sm font-medium">
          Name
          <input
            id="checkout-name"
            className="w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm"
            autoComplete="name"
            value={form.name}
            onChange={(event) => updateField('name', event.target.value)}
            required
          />
        </label>
        <label htmlFor="checkout-address-line1" className="grid gap-1 text-sm font-medium">
          Address line
          <input
            id="checkout-address-line1"
            className="w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm"
            autoComplete="address-line1"
            value={form.line1}
            onChange={(event) => updateField('line1', event.target.value)}
            required
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_90px]">
          <label htmlFor="checkout-city" className="grid gap-1 text-sm font-medium">
            City
            <input
              id="checkout-city"
              className="w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm"
              autoComplete="address-level2"
              value={form.city}
              onChange={(event) => updateField('city', event.target.value)}
              required
            />
          </label>
          <label htmlFor="checkout-country" className="grid gap-1 text-sm font-medium">
            Country
            <input
              id="checkout-country"
              className="w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm uppercase"
              autoComplete="country"
              maxLength={2}
              value={form.country}
              onChange={(event) => updateField('country', event.target.value)}
              required
            />
          </label>
        </div>
        <label htmlFor="checkout-postal-code" className="grid gap-1 text-sm font-medium">
          Postcode
          <input
            id="checkout-postal-code"
            className="w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm"
            autoComplete="postal-code"
            value={form.postalCode}
            onChange={(event) => updateField('postalCode', event.target.value)}
            required
          />
        </label>
        <label htmlFor="checkout-coupon-applied" className="grid gap-1 text-sm font-medium">
          Coupon applied
          <input
            id="checkout-coupon-applied"
            className="w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm uppercase"
            readOnly
            value={couponCode}
          />
          <span className="text-xs font-normal text-muted-foreground">
            Change it in the checkout totals above.
          </span>
        </label>
      </div>
      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={submitting}
        onClick={placeOrder}
      >
        {submitting ? 'Placing order...' : 'Place order'}
      </Button>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
