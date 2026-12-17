import { CommerceDashboard } from '@/components/commerce/commerce-dashboard';
import { getDemoOrders, getStoreMetrics } from '@/lib/commerce/service';

export default async function OrdersAdminPage() {
  const [metrics, orders] = await Promise.all([getStoreMetrics(), getDemoOrders()]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Fulfilment</p>
        <h1 className="font-display text-4xl font-semibold">Orders</h1>
      </div>
      <CommerceDashboard view="orders" metrics={metrics} orders={orders} />
    </div>
  );
}

