import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StoreShell } from '@/components/commerce/store-shell';
import { Button } from '@/components/ui/button';
import { getCheckoutSuccessOrder } from '@/lib/commerce/service';
import { formatMoney } from '@/lib/commerce/catalog';

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderAccessToken?: string; orderId?: string; session_id?: string }>;
}) {
  const { orderAccessToken, orderId, session_id: stripeCheckoutSessionId } = await searchParams;
  if (!orderId) notFound();
  const order = await getCheckoutSuccessOrder(orderId, { orderAccessToken, stripeCheckoutSessionId });
  if (!order) notFound();
  const orderUrl = orderAccessToken
    ? `/orders/${order.id}?orderAccessToken=${encodeURIComponent(orderAccessToken)}`
    : null;

  return (
    <StoreShell>
      <section className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Order confirmed</p>
        <h1 className="mt-3 font-display text-5xl font-semibold">Thank you for your order.</h1>
        <div className="mt-8 rounded-lg border border-border bg-card p-6">
          <p className="font-mono text-sm text-muted-foreground">{order.id}</p>
          <p className="mt-3 font-display text-3xl font-semibold">{formatMoney(order.totalCents)}</p>
          <div className="mt-6 space-y-3">
            {order.events.map((event) => (
              <div key={event.label} className="rounded-md bg-muted p-3 text-sm">{event.label}</div>
            ))}
          </div>
          {orderUrl && (
            <Button asChild className="mt-6">
              <Link href={orderUrl}>View order history</Link>
            </Button>
          )}
        </div>
      </section>
    </StoreShell>
  );
}

