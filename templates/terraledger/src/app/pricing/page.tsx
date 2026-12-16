import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { Button } from '@/components/ui/button';
import { PricingPlans } from '@/components/marketing/pricing-plans';
import { PricingCompare } from '@/components/marketing/pricing-compare';
import { PricingFAQ } from '@/components/marketing/pricing-faq';
import { DemoNotice } from '@/components/ui/demo-notice';
export const metadata: Metadata = {
  alternates: { canonical: '/pricing/' },
  title: 'Pricing',
  description:
    'Simple, transparent pricing for carbon accounting and ESG reporting. Start free for 14 days.',
};

export default function PricingPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-4">
            Simple, transparent pricing
          </h1>
          <p className="text-lg text-muted-foreground">
            Scale as you grow. Cancel anytime.
          </p>
        </div>

        {/* CUSTOMISE: DELETE this <DemoNotice> once your real pricing is in place. */}
        <DemoNotice>
          The prices, trial length, refund policy, and plan matrix below are
          illustrative. Replace them in <code>src/components/marketing/pricing-plans.tsx</code>,
          <code> pricing-compare.tsx</code>, and <code>pricing-faq.tsx</code> before launch.
        </DemoNotice>

        <PricingPlans />
        <PricingCompare />
        <PricingFAQ />

        {/* Enterprise CTA banner */}
        <div className="mt-20 rounded-2xl bg-primary p-10 text-center">
          <h2 className="text-2xl font-bold text-primary-foreground mb-3">
            Need a custom solution?
          </h2>
          <p className="text-primary-foreground mb-8 max-w-xl mx-auto leading-relaxed">
            Enterprise teams get custom data models, dedicated infrastructure, a named implementation
            lead, and SLA-backed support around the clock.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button size="lg" variant="secondary" asChild>
              <Link href="/contact/">Talk to sales</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
              asChild
            >
              <Link href="/docs/">View documentation</Link>
            </Button>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
