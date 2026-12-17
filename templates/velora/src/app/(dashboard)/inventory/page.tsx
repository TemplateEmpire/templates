import { CommerceDashboard } from '@/components/commerce/commerce-dashboard';
import { getDemoOrders, getStoreMetrics, listAdminProducts } from '@/lib/commerce/service';

export default async function InventoryPage() {
  const [metrics, orders, products] = await Promise.all([
    getStoreMetrics(),
    getDemoOrders(),
    listAdminProducts(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Stock control</p>
        <h1 className="font-display text-4xl font-semibold">Inventory</h1>
      </div>
      <CommerceDashboard view="inventory" metrics={metrics} orders={orders} products={products} />
    </div>
  );
}

