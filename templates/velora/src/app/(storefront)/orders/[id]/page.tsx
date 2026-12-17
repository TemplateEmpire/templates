import { notFound } from 'next/navigation';
import { StoreShell } from '@/components/commerce/store-shell';
import { formatMoney } from '@/lib/commerce/catalog';
import { getPublicOrder } from '@/lib/commerce/service';

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ orderAccessToken?: string }>;
}) {
  const { id } = await params;
  const { orderAccessToken } = await searchParams;
  const order = await getPublicOrder(id, orderAccessToken);
  if (!order) notFound();

  return (
    <StoreShell>
      <section className="mx-auto max-w-3xl px-6 py-16">
        <p className="font-mono text-sm text-muted-foreground">{order.id}</p>
        <h1 className="mt-3 font-display text-5xl font-semibold">Order {order.status}</h1>
        <div className="mt-8 rounded-lg border border-border bg-card p-6">
          <div className="flex justify-between gap-4">
            <div>
              <p className="font-semibold">{order.customer}</p>
              <p className="text-sm text-muted-foreground">{order.email}</p>
            </div>
            <p className="font-display text-3xl font-semibold">{formatMoney(order.totalCents)}</p>
          </div>
          <div className="mt-6 grid gap-3">
            {order.events.map((event) => (
              <div key={event.id} className="rounded-md bg-muted p-3 text-sm">{event.label}</div>
            ))}
          </div>
        </div>
      </section>
    </StoreShell>
  );
}

