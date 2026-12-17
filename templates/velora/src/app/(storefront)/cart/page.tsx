import { CartWorkflow } from '@/components/commerce/cart-workflow';
import { StoreShell } from '@/components/commerce/store-shell';
import { listProducts } from '@/lib/commerce/service';

export default async function CartPage({ searchParams }: { searchParams: Promise<{ add?: string; variant?: string }> }) {
  const params = await searchParams;
  const products = await listProducts();

  return (
    <StoreShell>
      <CartWorkflow initialAdd={params.add} initialVariant={params.variant} products={products} />
    </StoreShell>
  );
}
