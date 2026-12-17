import { CommerceDashboard } from '@/components/commerce/commerce-dashboard';
import { getDemoOrders, getStoreMetrics, listAdminCoupons } from '@/lib/commerce/service';

export default async function CouponsPage() {
  const [metrics, orders, coupons] = await Promise.all([
    getStoreMetrics(),
    getDemoOrders(),
    listAdminCoupons(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Discounts</p>
        <h1 className="font-display text-4xl font-semibold">Coupons</h1>
      </div>
      <CommerceDashboard view="coupons" metrics={metrics} orders={orders} coupons={coupons} />
    </div>
  );
}

