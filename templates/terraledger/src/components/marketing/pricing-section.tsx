/* Server Component — renders static markup only; the scroll-triggered
   entrance animations are isolated inside <RevealOnScroll> (the only client
   boundary in this subtree), so this file does NOT need `'use client'`.
   Keeping it server-rendered means the section's JSX never reaches the
   client bundle / hydration.

   DEMO_CONTENT — Homepage compact pricing summary. Prices, trial length, and
   stack coverage are illustrative only — replace with real commercial terms
   before publishing. The full /pricing page (pricing-plans.tsx) carries the
   same demo caveat. */

import { Check, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { SITE_CONFIG } from '@/config/site';
import { RevealOnScroll } from '@/components/ui/reveal-on-scroll';

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

// CUSTOMISE: Replace with your actual pricing
const INCLUDED = [
  'Scope 1, 2 & 3 emissions tracking',
  'CSRD & GHG Protocol report generation',
  'Supply chain carbon mapping',
  'Audit-ready data exports',
  'Unlimited team members',
  'API access & integrations',
  'Priority support & onboarding',
  'SSO & enterprise security',
];

// CUSTOMISE: Replace with your actual FAQ content
const FAQ = [
  { q: 'Can I try it before committing?', a: 'Yes, every plan includes a 14-day free trial. No credit card required.' },
  { q: 'What reporting frameworks are supported?', a: 'CSRD, GHG Protocol, TCFD, CDP, SEC Climate, and ISSB/IFRS S2 out of the box.' },
  { q: 'Can I upgrade or downgrade later?', a: 'Yes. Switch plans at any time. Changes take effect on your next billing cycle.' },
  { q: 'What if it doesn\'t work for my organisation?', a: `We offer a 30-day money-back guarantee. If ${SITE_CONFIG.name} doesn\'t fit your needs, we\'ll refund you. No questions asked.` },
];

export function PricingSection() {
  return (
    <section className="section-green" id="pricing" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="text-center mb-12">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mt-3 text-lg text-muted-foreground max-w-xl mx-auto">
            Start free, scale as your reporting needs grow.
          </p>
        </RevealOnScroll>

        {/* Single pricing card */}
        <RevealOnScroll variant="scale-in" delayMs={100} className="max-w-lg mx-auto">
          <div className="relative rounded-2xl border border-primary/20 bg-card shadow-xl shadow-primary/5 overflow-hidden">
            {/* Top accent bar */}
            <div className="h-1 bg-gradient-to-r from-primary via-primary/80 to-primary/40" />

            <div className="p-8 sm:p-10">
              {/* Badge */}
              {/* CUSTOMISE: Replace with your actual pricing */}
              <span className="inline-block rounded-full border border-primary/25 bg-primary/8 px-3 py-1 text-xs font-semibold text-primary mb-6">
                Most Popular
              </span>

              {/* Price — CUSTOMISE: keep this in sync with the Startup tier in
                  pricing-plans.tsx so homepage and /pricing never contradict each other. */}
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-sm text-muted-foreground">From</span>
                <span className="font-display text-5xl sm:text-6xl font-extrabold text-foreground">$159</span>
                <span className="text-lg text-muted-foreground">/mo</span>
              </div>
              <p className="text-sm text-muted-foreground mb-8">
                Startup tier, billed annually · 14-day free trial
              </p>

              {/* CTAs */}
              <div className="flex flex-col gap-3 mb-8">
                <Button size="lg" className="w-full" asChild>
                  <Link href="/register/">
                    Start Free Trial
                  </Link>
                </Button>
                {IS_DEMO ? (
                  <Button size="lg" variant="outline" className="w-full" asChild>
                    <Link href="/dashboard/" className="inline-flex items-center gap-2">
                      View Live Demo <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                ) : (
                  <Button size="lg" variant="outline" className="w-full" asChild>
                    <Link href="/contact/" className="inline-flex items-center gap-2">
                      Book a demo <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                )}
              </div>

              {/* Included features */}
              <ul className="space-y-3">
                {INCLUDED.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm">
                    <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </RevealOnScroll>

        {/* FAQ */}
        <RevealOnScroll variant="fade-up" delayMs={200} className="mt-16 max-w-2xl mx-auto">
          <h3 className="font-display text-xl font-bold text-center mb-8">Frequently asked questions</h3>
          <div className="space-y-6">
            {FAQ.map((item) => (
              <div key={item.q}>
                <p className="text-sm font-semibold text-foreground">{item.q}</p>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
