import { CommerceDashboard } from '@/components/commerce/commerce-dashboard';
import { getDemoOrders, getStoreMetrics } from '@/lib/commerce/service';

export default async function DashboardPage() {
  const [metrics, orders] = await Promise.all([getStoreMetrics(), getDemoOrders()]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          Your store
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold">
          Today in the shop
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
          Sales so far, orders to send, stock that is running low and how your
          discount codes are doing.
        </p>
      </div>

      <CommerceDashboard metrics={metrics} orders={orders} view="overview" />

      <section className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-semibold">Running low</h2>
          <CommerceDashboard metrics={metrics} orders={orders} view="inventory" />
        </div>
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-semibold">Recent orders</h2>
          <CommerceDashboard metrics={metrics} orders={orders} view="orders" />
        </div>
      </section>
    </div>
  );
}
