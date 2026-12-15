import { notFound } from 'next/navigation';
import { SITE_CONFIG } from '@/lib/site-config';
import { BillingClient } from './billing-page';

export default function BillingPage() {
  if (
    !SITE_CONFIG.commerce.enabled ||
    SITE_CONFIG.commerce.mode !== 'subscription'
  ) {
    notFound();
  }
  return <BillingClient />;
}
