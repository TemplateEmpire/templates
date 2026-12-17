'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { CheckoutSubmitButton } from '@/components/commerce/checkout-submit-button';
import { Button } from '@/components/ui/button';
import { formatMoney, type Product } from '@/lib/commerce/catalog';

type StoredCartLine = {
  productSlug: string;
  variantId?: string;
  quantity: number;
};

type QuoteLine = {
  product: Product;
  variantId: string;
  variantLabel: string;
  quantity: number;
  unitCents: number;
  lineCents: number;
};

type CartQuote = {
  lines: QuoteLine[];
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  freeShippingThresholdCents: number;
  couponCode: string | null;
};

const CART_STORAGE_KEY = 'velora:cart-lines';
const COUPON_STORAGE_KEY = 'velora:coupon';
/** Waits for a pause in typing before asking the server for a new total. */
const QUOTE_DELAY_MS = 300;

/** One line per product and option, so two colours of the same item stay apart. */
function lineKey(line: { productSlug: string; variantId?: string }) {
  return `${line.productSlug}:${line.variantId ?? ''}`;
}

function normaliseLines(lines: StoredCartLine[]) {
  const byKey = new Map<string, StoredCartLine>();
  for (const line of lines) {
    if (!line.productSlug) continue;
    const current = byKey.get(lineKey(line));
    const nextQuantity = Math.min(20, Math.max(1, Math.trunc(line.quantity || 1)));
    byKey.set(lineKey(line), {
      productSlug: line.productSlug,
      ...(line.variantId ? { variantId: line.variantId } : {}),
      quantity: Math.min(20, (current?.quantity ?? 0) + nextQuantity),
    });
  }
  return Array.from(byKey.values());
}

function readStoredCart(): StoredCartLine[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return normaliseLines(parsed);
  } catch {
    return [];
  }
}

function writeStoredCart(lines: StoredCartLine[]) {
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(normaliseLines(lines)));
}

function readStoredCoupon(): string {
  try {
    return window.localStorage.getItem(COUPON_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

function writeStoredCoupon(couponCode: string) {
  window.localStorage.setItem(COUPON_STORAGE_KEY, couponCode.trim().toUpperCase());
}

/** Prices the cart. A code that does not apply is reported, but never hides the cart itself. */
async function priceCart(lines: StoredCartLine[], couponCode: string): Promise<{ quote: CartQuote; couponError: string | null }> {
  try {
    return { quote: await fetchQuote(lines, couponCode), couponError: null };
  } catch (error) {
    if (!couponCode.trim()) throw error;
    const quote = await fetchQuote(lines, '');
    return { quote, couponError: 'That code does not apply to this order.' };
  }
}

async function fetchQuote(lines: StoredCartLine[], couponCode: string): Promise<CartQuote> {
  const response = await fetch('/api/store/cart/quote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      lines,
      couponCode: couponCode.trim().toUpperCase() || undefined,
    }),
  });
  const payload = await response.json() as { data?: CartQuote; error?: { message?: string } };
  if (!response.ok || !payload.data) {
    throw new Error(payload.error?.message ?? 'Could not quote this cart.');
  }
  return payload.data;
}

export function CartWorkflow({
  initialAdd,
  initialVariant,
  products,
}: {
  initialAdd?: string;
  initialVariant?: string;
  products: Product[];
}) {
  const [ready, setReady] = useState(false);
  const [lines, setLines] = useState<StoredCartLine[]>([]);
  const [couponCode, setCouponCode] = useState('');
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [error, setError] = useState<string | null>(null);

  const productSlugs = useMemo(() => new Set(products.map((product) => product.slug)), [products]);

  useEffect(() => {
    const stored = readStoredCart().filter((line) => productSlugs.has(line.productSlug));
    const withInitial = initialAdd && productSlugs.has(initialAdd)
      ? normaliseLines([...stored, { productSlug: initialAdd, variantId: initialVariant ?? products.find((product) => product.slug === initialAdd)?.variants[0]?.id, quantity: 1 }])
      : stored;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Hydrates client cart state from localStorage after mount.
    setLines(withInitial);
    setCouponCode(readStoredCoupon());
    setReady(true);
    // Drop ?add= from the address so a reload does not add the item again.
    if (initialAdd) window.history.replaceState(null, '', '/cart');
  }, [initialAdd, initialVariant, productSlugs, products]);

  useEffect(() => {
    if (!ready) return;
    writeStoredCart(lines);
    writeStoredCoupon(couponCode);
    if (lines.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Clears stale quote after the shopper removes the final cart item.
      setQuote(null);
      return;
    }

    let alive = true;
    const timer = setTimeout(() => {
      priceCart(lines, couponCode)
        .then((result) => {
          if (!alive) return;
          setQuote(result.quote);
          setError(result.couponError);
        })
        .catch((err) => {
          if (!alive) return;
          setQuote(null);
          setError(err instanceof Error ? err.message : 'Could not price this cart.');
        });
    }, QUOTE_DELAY_MS);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [couponCode, lines, ready]);

  function setQuantity(key: string, quantity: number) {
    setLines((current) => current
      .map((line) => lineKey(line) === key
        ? { ...line, quantity: Math.min(20, Math.max(1, Math.trunc(quantity || 1))) }
        : line));
  }

  function removeLine(key: string) {
    setLines((current) => current.filter((line) => lineKey(line) !== key));
  }

  return (
    <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div>
        <h1 className="font-display text-5xl font-semibold">Shopping cart</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Your cart stays here on this device until you are ready.
        </p>

        <div className="mt-8 space-y-4">
          {quote?.lines.map((line) => (
            <article key={line.variantId} className="rounded-lg border border-border bg-card p-5">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_7rem_6rem_auto] sm:items-center">
                <div>
                  <h2 className="font-display text-2xl font-semibold">{line.product.name}</h2>
                  <p className="text-sm text-muted-foreground">{line.variantLabel}</p>
                </div>
                <label htmlFor={`cart-quantity-${line.variantId}`} className="grid gap-1 text-sm font-medium">
                  Qty
                  <input
                    id={`cart-quantity-${line.variantId}`}
                    min="1"
                    max="20"
                    type="number"
                    value={line.quantity}
                    onChange={(event) => setQuantity(lineKey({ productSlug: line.product.slug, variantId: line.variantId }), Number(event.target.value))}
                    className="rounded-md border border-border bg-background px-3 py-2 text-sm"
                  />
                </label>
                <p className="font-display text-2xl font-semibold">{formatMoney(line.lineCents)}</p>
                <Button type="button" variant="outline" onClick={() => removeLine(lineKey({ productSlug: line.product.slug, variantId: line.variantId }))}>
                  Remove
                </Button>
              </div>
            </article>
          ))}

          {ready && lines.length === 0 ? (
            <div className="rounded-lg border border-border bg-card p-6">
              <p className="font-display text-2xl font-semibold">Your cart is empty.</p>
              <p className="mt-2 text-sm text-muted-foreground">Anything you add from the shop will appear here.</p>
              <Button asChild className="mt-5">
                <Link href="/shop">Browse products</Link>
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      <aside className="h-fit rounded-lg border border-border bg-card p-6">
        <h2 className="font-display text-2xl font-semibold">Order summary</h2>
        <label htmlFor="cart-coupon" className="mt-5 grid gap-1 text-sm font-medium">
          Coupon
          <input
            id="cart-coupon"
            className="rounded-md border border-border bg-background px-3 py-2 text-sm uppercase"
            value={couponCode}
            onChange={(event) => setCouponCode(event.target.value)}
          />
        </label>
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(quote?.subtotalCents ?? 0)}</dd></div>
          <div className="flex justify-between"><dt>Discount</dt><dd>-{formatMoney(quote?.discountCents ?? 0)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{formatMoney(quote?.shippingCents ?? 0)}</dd></div>
          <div className="flex justify-between"><dt>Tax</dt><dd>{formatMoney(quote?.taxCents ?? 0)}</dd></div>
          <div className="flex justify-between border-t border-border pt-3 font-semibold">
            <dt>Total</dt><dd>{formatMoney(quote?.totalCents ?? 0)}</dd>
          </div>
        </dl>
        <Button asChild size="lg" className="mt-6 w-full" disabled={lines.length === 0}>
          <Link href="/checkout">Guest checkout</Link>
        </Button>
      </aside>
    </section>
  );
}

export function CheckoutWorkflow() {
  const [ready, setReady] = useState(false);
  const [lines, setLines] = useState<StoredCartLine[]>([]);
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = readStoredCart();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Hydrates checkout from the persisted client cart.
    setLines(stored);
    setCouponCode(readStoredCoupon());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || lines.length === 0) return;

    let alive = true;
    const timer = setTimeout(() => {
      priceCart(lines, couponCode)
        .then((result) => {
          if (!alive) return;
          setQuote(result.quote);
          setError(result.couponError);
        })
        .catch((err) => {
          if (!alive) return;
          setQuote(null);
          setError(err instanceof Error ? err.message : 'Could not price this cart.');
        });
    }, QUOTE_DELAY_MS);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [couponCode, lines, ready]);

  if (ready && lines.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Guest checkout</p>
        <h1 className="mt-3 font-display text-5xl font-semibold">Your cart is empty.</h1>
        <p className="mt-4 text-muted-foreground">
          Add something from the shop and come back here to pay.
        </p>
        <Button asChild className="mt-6">
          <Link href="/shop">Browse products</Link>
        </Button>
      </section>
    );
  }

  return (
    <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Guest checkout</p>
        <h1 className="mt-3 font-display text-5xl font-semibold">No account required.</h1>
        <div className="mt-8 grid gap-4">
          {[
            ['Your details', 'We send your confirmation and tracking link to this email address.'],
            ['Where to send it', 'Enter the delivery address. We ship to the UK, the EU and the US.'],
            ['Pay', 'You pay on a secure page, then come straight back here for your receipt.'],
          ].map(([step, detail], index) => (
            <section key={step} className="rounded-lg border border-border bg-card p-5">
              <p className="text-sm font-semibold text-primary">Step {index + 1}</p>
              <h2 className="mt-2 font-display text-2xl font-semibold">{step}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {detail}
              </p>
            </section>
          ))}
        </div>
      </div>
      <aside className="h-fit rounded-lg border border-border bg-card p-6">
        <h2 className="font-display text-2xl font-semibold">Checkout totals</h2>
        <label htmlFor="checkout-coupon" className="mt-5 grid gap-1 text-sm font-medium">
          Coupon
          <input
            id="checkout-coupon"
            className="rounded-md border border-border bg-background px-3 py-2 text-sm uppercase"
            value={couponCode}
            onChange={(event) => setCouponCode(event.target.value)}
          />
        </label>
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(quote?.subtotalCents ?? 0)}</dd></div>
          <div className="flex justify-between"><dt>Discount</dt><dd>-{formatMoney(quote?.discountCents ?? 0)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{formatMoney(quote?.shippingCents ?? 0)}</dd></div>
          <div className="flex justify-between"><dt>Tax</dt><dd>{formatMoney(quote?.taxCents ?? 0)}</dd></div>
          <div className="flex justify-between border-t border-border pt-3 font-semibold">
            <dt>Total</dt><dd>{formatMoney(quote?.totalCents ?? 0)}</dd>
          </div>
        </dl>
        <CheckoutSubmitButton couponCode={quote?.couponCode ?? ''} lines={lines} />
      </aside>
    </section>
  );
}
