import { notFound } from 'next/navigation';
import { PricingTable } from '@/components/landing/pricing-table';
import { Faq } from '@/components/landing/faq';
import { CtaBanner } from '@/components/landing/cta-banner';
import { SITE_CONFIG } from '@/lib/site-config';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: `Pricing | ${SITE_CONFIG.productName}`,
  description: `Compare ${SITE_CONFIG.productName} plans side by side. Free, Pro, and Business tiers with transparent pricing.`,
};

export default function PricingPage() {
  if (
    !SITE_CONFIG.commerce.enabled ||
    SITE_CONFIG.commerce.mode !== 'subscription'
  ) {
    notFound();
  }
  return (
    <>
      <section className="px-6 pt-12 sm:px-12 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-display text-3xl tracking-tight text-foreground sm:text-4xl">
            Simple, transparent pricing
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            Start free. Upgrade when you need more power. No surprises.
          </p>
        </div>
      </section>
      <PricingTable />
      <Faq />
      <CtaBanner />
    </>
  );
}
