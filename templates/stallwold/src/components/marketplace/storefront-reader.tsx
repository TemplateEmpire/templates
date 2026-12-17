'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Boxes,
  CreditCard,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Store,
  Trash2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { CardPayment, type CardPaymentOutcome } from '@/components/marketplace/card-payment';

type StorefrontData = {
  categories: Array<{ id: string; name: string; description: string | null; featured: boolean }>;
  products: Array<{
    id: string;
    sellerId: string;
    categoryId: string | null;
    title: string;
    description: string | null;
    priceCents: number;
    price: string;
    compareAt: string | null;
    stockQuantity: number;
    rating: string;
    reviewCount: number;
    featured: boolean;
    sellerName: string;
    categoryName: string | null;
    metadata: Record<string, unknown>;
  }>;
  sellers: Array<{ id: string; storeName: string; tagline: string | null; payoutStatus: string; rating: string }>;
  reviews: Array<{ id: string; title: string; rating: string; productTitle: string; sellerName: string }>;
};

type CartLine = {
  productId: string;
  quantity: number;
};

type PendingPayment = {
  publishableKey: string;
  clientSecret: string;
  orderNumber: string;
  amountLabel: string;
};

// Order numbers come back in the URL after a bank redirect, so only show one
// that looks like an order number.
const ORDER_NUMBER_PATTERN = /^[A-Za-z0-9-]{1,40}$/;

function paymentResultMessage(orderNumber: string, status: string): string {
  if (status === 'succeeded') return `Thank you. Your payment for order ${orderNumber} went through.`;
  if (status === 'processing') return `Thank you. Your payment for order ${orderNumber} is still being processed.`;
  return `The payment for order ${orderNumber} did not go through. Your card has not been charged.`;
}

// Some payment methods send the buyer to their bank and back. Stripe adds
// redirect_status to the return URL, and the card form adds the order number.
function readPaymentReturn(): { message: string } | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const status = params.get('redirect_status');
  const orderNumber = params.get('order');
  if (!status || !orderNumber || !ORDER_NUMBER_PATTERN.test(orderNumber)) return null;
  return { message: paymentResultMessage(orderNumber, status) };
}

type StorefrontProduct = StorefrontData['products'][number];
type CartProduct = StorefrontProduct & { quantity: number };

function sanitizeCartLines(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];
  const byProduct = new Map<string, number>();
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const productId = 'productId' in item && typeof item.productId === 'string' ? item.productId : '';
    const rawQuantity = 'quantity' in item && typeof item.quantity === 'number' ? item.quantity : 0;
    const quantity = Math.min(99, Math.max(1, Math.trunc(rawQuantity)));
    if (!productId || !Number.isFinite(quantity)) continue;
    byProduct.set(productId, Math.min(99, (byProduct.get(productId) ?? 0) + quantity));
  }
  return Array.from(byProduct, ([productId, quantity]) => ({ productId, quantity }));
}

export function StorefrontReader() {
  const { isAuthenticated, fetchWithAuth } = useAuth();
  const [data, setData] = useState<StorefrontData | null>(null);
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState('featured');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  // The page shows a skeleton until the storefront loads, so reading the URL
  // here does not change the first render and cannot cause a hydration mismatch.
  const [cartMessage, setCartMessage] = useState<string | null>(() => readPaymentReturn()?.message ?? null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [pendingPayment, setPendingPayment] = useState<PendingPayment | null>(null);
  const [cartProductsById, setCartProductsById] = useState<Record<string, StorefrontProduct>>({});
  const [cart, setCart] = useState<CartLine[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      return sanitizeCartLines(JSON.parse(window.localStorage.getItem('stallwold-cart-items') ?? '[]'));
    } catch {
      return [];
    }
  });
  const [recentIds, setRecentIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      return JSON.parse(window.localStorage.getItem('stallwold-recent-products') ?? '[]') as string[];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    window.localStorage.setItem('stallwold-cart-items', JSON.stringify(cart));
  }, [cart]);

  // The payment result is shown once (see cartMessage above), so take Stripe's
  // parameters off the URL and a reload does not show it again.
  useEffect(() => {
    if (readPaymentReturn()) window.history.replaceState(null, '', window.location.pathname);
  }, []);

  useEffect(() => {
    async function load() {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (categoryId) params.set('categoryId', categoryId);
      if (sort) params.set('sort', sort);
      const response = await fetch(`/api/marketplace/storefront?${params.toString()}`);
      if (!response.ok) return;
      const payload = (await response.json()) as { data: StorefrontData };
      setData(payload.data);
      setCartProductsById((current) => {
        const next = { ...current };
        for (const product of payload.data.products) {
          next[product.id] = product;
        }
        return next;
      });
    }
    void load();
  }, [categoryId, query, sort]);

  const recentProducts = useMemo(
    () => data
      ? recentIds
        .map((id) => data.products.find((product) => product.id === id))
        .filter((product): product is StorefrontData['products'][number] => Boolean(product))
      : [],
    [data, recentIds],
  );

  const cartProducts = useMemo(
    () => cart
      .map((line) => {
        const product = cartProductsById[line.productId];
        return product ? { ...product, quantity: line.quantity } : null;
      })
      .filter((product): product is CartProduct => Boolean(product)),
    [cart, cartProductsById],
  );

  const cartTotalCents = cartProducts.reduce(
    (sum, product) => sum + (product.priceCents * product.quantity),
    0,
  );

  if (!data) {
    return (
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
        <div className="h-96 animate-pulse rounded-lg bg-muted" />
      </main>
    );
  }

  const featured = data.products.filter((product) => product.featured);
  const gridProducts = featured.length > 0 ? featured.concat(data.products.filter((product) => !product.featured)) : data.products;

  function rememberProduct(product: StorefrontProduct) {
    setCartProductsById((current) => ({ ...current, [product.id]: product }));
    const productId = product.id;
    const next = [productId, ...recentIds.filter((id) => id !== productId)].slice(0, 4);
    setRecentIds(next);
    window.localStorage.setItem('stallwold-recent-products', JSON.stringify(next));
  }

  function formatCartTotal(value: number) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: value % 100 === 0 ? 0 : 2,
    }).format(value / 100);
  }

  function handlePaid(outcome: CardPaymentOutcome) {
    if (!pendingPayment) return;
    setCartMessage(paymentResultMessage(pendingPayment.orderNumber, outcome));
    setPendingPayment(null);
  }

  function updateQuantity(productId: string, nextQuantity: number) {
    setCart((current) => current
      .map((line) => line.productId === productId ? { ...line, quantity: Math.max(1, nextQuantity) } : line)
      .filter((line) => line.quantity > 0));
  }

  function removeFromCart(productId: string) {
    setCart((current) => current.filter((line) => line.productId !== productId));
    setCartMessage(null);
  }

  function addToCart(product: StorefrontProduct) {
    rememberProduct(product);
    const activeCartSeller = cartProducts[0]?.sellerId;
    if (activeCartSeller && activeCartSeller !== product.sellerId) {
      setCartMessage('You can buy from one seller at a time. Check out or clear your cart before adding items from another seller.');
      return;
    }

    setCart((current) => {
      const existing = current.find((line) => line.productId === product.id);
      if (existing) {
        return current.map((line) => (
          line.productId === product.id
            ? { ...line, quantity: Math.min(line.quantity + 1, product.stockQuantity) }
            : line
        ));
      }
      return [...current, { productId: product.id, quantity: 1 }];
    });
    setCartMessage(`${product.title} added to cart.`);
  }

  async function checkoutCart() {
    if (cartProducts.length === 0) return;
    if (!isAuthenticated) {
      setCartMessage('Please sign in to check out.');
      return;
    }
    const sellerIds = new Set(cartProducts.map((product) => product.sellerId));
    if (sellerIds.size > 1) {
      setCartMessage('You can buy from one seller at a time. Remove items from other sellers to check out.');
      return;
    }

    setIsCheckingOut(true);
    setCartMessage(null);
    const amountLabel = formatCartTotal(cartTotalCents);

    try {
      const orderResponse = await fetchWithAuth('/api/marketplace/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyerEmail: buyerEmail.trim(),
          buyerName: buyerName.trim() || undefined,
          shippingCity: shippingCity.trim() || undefined,
          items: cartProducts.map((product) => ({
            productId: product.id,
            quantity: product.quantity,
          })),
        }),
      });

      const orderPayload = await orderResponse.json().catch(() => null) as {
        data?: { order?: { id: string; orderNumber: string } };
        error?: { message?: string };
      } | null;
      if (!orderResponse.ok || !orderPayload?.data?.order?.id) {
        setCartMessage(orderPayload?.error?.message ?? 'Your order could not be placed. Please try again.');
        return;
      }

      const checkoutResponse = await fetchWithAuth('/api/marketplace/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: orderPayload.data.order.id }),
      });
      const checkoutPayload = await checkoutResponse.json().catch(() => null) as {
        data?: { clientSecret?: string; paymentIntentId?: string; publishableKey?: string | null };
        error?: { message?: string };
      } | null;
      if (!checkoutResponse.ok || !checkoutPayload?.data?.paymentIntentId) {
        setCartMessage(checkoutPayload?.error?.message ?? 'Payment could not be started. Please try again.');
        return;
      }

      const orderNumber = orderPayload.data.order.orderNumber;
      const { clientSecret, publishableKey } = checkoutPayload.data;
      setCart([]);
      setBuyerEmail('');
      setBuyerName('');
      setShippingCity('');

      if (publishableKey && clientSecret) {
        setPendingPayment({ publishableKey, clientSecret, orderNumber, amountLabel });
        return;
      }
      // Without Stripe keys the server makes a stand-in payment, so there is no
      // card to take. See "Taking the card payment" in CUSTOMIZATION.md.
      setCartMessage(`Thank you. Order ${orderNumber} has been placed. Card payments are not set up yet, so no payment was taken.`);
    } finally {
      setIsCheckingOut(false);
    }
  }

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-7xl gap-6 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:px-8">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Store className="size-4 text-primary" />
              <span>Marketplace</span>
            </div>
            <h1 className="mt-5 max-w-4xl font-display text-5xl font-semibold leading-none tracking-normal text-foreground md:text-7xl">
              Things made and sold by independent sellers.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground">
              Browse by category or search, read reviews, and buy straight from the seller.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
              >
                Seller sign in
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground"
              >
                Seller dashboard
              </Link>
            </div>
          </div>

          <div className="grid gap-4">
            <TrustSignal icon={Search} label="Categories" value={`${data.categories.length}`} />
            <TrustSignal icon={ShieldCheck} label="Sellers" value={`${data.sellers.length}`} />
            <TrustSignal icon={Boxes} label="Products" value={`${data.products.length}`} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-normal text-foreground">Products</h2>
            <p className="mt-2 text-sm text-muted-foreground">Everything for sale on the marketplace.</p>
          </div>
          <Sparkles className="hidden size-6 text-primary md:block" />
        </div>

        <div className="mb-6 grid gap-3 rounded-lg border border-border bg-card p-4 md:grid-cols-[minmax(0,1fr)_14rem_12rem]">
          <label className="space-y-2 text-sm">
            <span className="font-medium text-foreground">Search products</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by product or description"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
            />
          </label>
          <label className="space-y-2 text-sm">
            <span className="font-medium text-foreground">Category</span>
            <select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
            >
              <option value="">All categories</option>
              {data.categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-sm">
            <span className="font-medium text-foreground">Sort</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="popular">Popular</option>
              <option value="rating">Rating</option>
              <option value="price_asc">Price low to high</option>
              <option value="price_desc">Price high to low</option>
            </select>
          </label>
        </div>

        <div className="mb-6 grid gap-4 rounded-lg border border-border bg-card p-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div>
            <div className="flex items-center gap-2">
              <ShoppingCart className="size-5 text-primary" />
              <h2 className="font-display text-2xl font-semibold tracking-normal text-foreground">Cart</h2>
            </div>
            {cartProducts.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">Your cart is empty.</p>
            ) : (
              <div className="mt-4 grid gap-3">
                {cartProducts.map((product) => (
                  <div key={product.id} className="flex items-center justify-between gap-3 rounded-md bg-background p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{product.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{product.sellerName} - {product.price}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, product.quantity - 1)}
                        disabled={product.quantity <= 1}
                        className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-card text-foreground"
                        aria-label={`Decrease ${product.title} quantity`}
                      >
                        <Minus className="size-4" />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold text-foreground">{product.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, Math.min(product.quantity + 1, product.stockQuantity))}
                        disabled={product.quantity >= product.stockQuantity}
                        className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-card text-foreground"
                        aria-label={`Increase ${product.title} quantity`}
                      >
                        <Plus className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-card text-foreground"
                        aria-label={`Remove ${product.title} from cart`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-md bg-background p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">Total</span>
              <span className="text-2xl font-semibold text-foreground">{pendingPayment ? pendingPayment.amountLabel : formatCartTotal(cartTotalCents)}</span>
            </div>
            {pendingPayment ? (
              <div className="mt-4">
                <CardPayment
                  publishableKey={pendingPayment.publishableKey}
                  clientSecret={pendingPayment.clientSecret}
                  orderNumber={pendingPayment.orderNumber}
                  amountLabel={pendingPayment.amountLabel}
                  onPaid={handlePaid}
                />
              </div>
            ) : (
            <>
            <div className="mt-4 grid gap-3">
              <input
                value={buyerEmail}
                onChange={(event) => setBuyerEmail(event.target.value)}
                placeholder="you@example.com"
                type="email"
                className="w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground"
                aria-label="Buyer email"
              />
              <input
                value={buyerName}
                onChange={(event) => setBuyerName(event.target.value)}
                placeholder="Your name"
                className="w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground"
                aria-label="Buyer name"
              />
              <input
                value={shippingCity}
                onChange={(event) => setShippingCity(event.target.value)}
                placeholder="Shipping city"
                className="w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground"
                aria-label="Shipping city"
              />
            </div>
            <button
              type="button"
              onClick={checkoutCart}
              disabled={cartProducts.length === 0 || !buyerEmail.trim() || isCheckingOut}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CreditCard className="size-4" />
              {isCheckingOut ? 'Placing order...' : 'Place order'}
            </button>
            </>
            )}
            {cartMessage && (
              <p className="mt-3 text-sm text-muted-foreground" role="status">{cartMessage}</p>
            )}
          </div>
        </div>

        {recentProducts.length > 0 && (
          <div className="mb-6 rounded-lg border border-border bg-muted/40 p-4">
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">Recently viewed</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {recentProducts.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => rememberProduct(product)}
                  className="rounded-full border border-border bg-card px-3 py-1 text-sm text-foreground"
                >
                  {product.title}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="columns-1 gap-4 md:columns-2 xl:columns-3">
          {gridProducts.map((product, index) => (
            <article
              key={product.id}
              className="mb-4 break-inside-avoid rounded-lg border border-border bg-card p-5"
            >
              <div className={index % 3 === 0 ? 'min-h-52 rounded-md bg-primary p-4 text-primary-foreground' : 'min-h-40 rounded-md bg-muted p-4 text-muted-foreground'}>
                <ShoppingBag className="size-6 text-current" />
                <p className="mt-16 text-sm font-semibold text-current">{product.categoryName ?? 'Featured'}</p>
              </div>
              <div className="mt-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-lg font-semibold text-foreground">{product.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{product.sellerName}</p>
                </div>
                {product.featured && <BadgeCheck className="size-5 text-primary" />}
              </div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{product.description}</p>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-xl font-semibold text-foreground">{product.price}</span>
                <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                  <Star className="size-4 text-primary" />
                  {product.rating}
                </span>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => rememberProduct(product)}
                  className="rounded-md border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground"
                >
                  View product
                </button>
                <button
                  type="button"
                  onClick={() => addToCart(product)}
                  disabled={product.stockQuantity <= 0}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ShoppingCart className="size-4" />
                  Add to cart
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto grid max-w-7xl gap-4 px-6 py-10 md:grid-cols-3 lg:px-8">
          {data.sellers.map((seller) => (
            <div key={seller.id} className="rounded-lg border border-border bg-card p-5">
              <div className="flex items-center justify-between gap-3">
                <Store className="size-5 text-primary" />
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                  {seller.payoutStatus}
                </span>
              </div>
              <p className="mt-5 text-lg font-semibold text-foreground">{seller.storeName}</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{seller.tagline}</p>
              <p className="mt-5 text-sm font-semibold text-foreground">{seller.rating} average rating</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function TrustSignal({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <Icon className="size-5 text-primary" />
      <p className="mt-8 text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-foreground">{value}</p>
    </div>
  );
}
