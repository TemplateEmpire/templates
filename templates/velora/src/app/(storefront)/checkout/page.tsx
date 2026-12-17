import { CheckoutWorkflow } from '@/components/commerce/cart-workflow';
import { StoreShell } from '@/components/commerce/store-shell';

export default function CheckoutPage() {
  return (
    <StoreShell>
      <CheckoutWorkflow />
    </StoreShell>
  );
}
