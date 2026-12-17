'use client';

/* DEMO_CONTENT — This file contains demonstration pricing tiers, values, and policy
   copy (trial length, refund window, stack coverage). These are illustrative only —
   replace every price, feature bullet, and policy statement with your own commercial
   terms before publishing. */

import { useState } from 'react';
import { motion } from 'motion/react';
import { useReducedMotion } from '@/lib/use-reduced-motion';
import { Check } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type BillingPeriod = 'monthly' | 'annual';

// CUSTOMISE: Replace every plan name, price, description, feature bullet, and
// cta string with your real commercial terms. Keep the Startup tier's `annual`
// value in sync with the "From $X" figure on the homepage (pricing-section.tsx)
// so developers don't see contradictory pricing between routes.
const PLANS = [
  {
    id: 'startup',
    name: 'Startup',
    monthly: 199,
    annual: 159,
    description: 'For growing teams starting their sustainability journey.',
    features: [
      'Up to 5 users',
      'Scope 1 & 2 tracking',
      '2 reporting frameworks',
      '10 data connectors',
      'Email support',
    ],
    cta: 'Start free 14-day trial',
    ctaVariant: 'outline' as const,
    href: '/register',
    popular: false,
  },
  {
    id: 'scale',
    name: 'Scale',
    monthly: 599,
    annual: 479,
    description: 'For scaling companies with complex reporting needs.',
    features: [
      'Up to 25 users',
      'Scope 1, 2 & 3 tracking',
      'All 6 frameworks (CSRD, GHG, TCFD, SBTi, CDP, GRI)',
      'Unlimited data connectors',
      'Supply chain mapping',
      'Priority support + CSM',
    ],
    cta: 'Start free trial',
    ctaVariant: 'default' as const,
    href: '/register',
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthly: null,
    annual: null,
    description: 'For global organisations with enterprise-grade requirements.',
    features: [
      'Unlimited users',
      'All Scale features',
      'Custom data models',
      'On-premise option',
      'Dedicated implementation',
      'SLA + 24/7 support',
      'SSO & SAML',
    ],
    cta: 'Talk to sales',
    ctaVariant: 'outline' as const,
    href: '/contact',
    popular: false,
  },
] as const;

export function PricingPlans() {
  // Default to annual so pricing-section.tsx "From $159/mo" CTA matches the
  // displayed price on first visit — avoids the click-through surprise of
  // landing on $199 when the homepage advertised $159.
  const [billing, setBilling] = useState<BillingPeriod>('annual');
  // Reduced-motion users see an instant snap to the new position rather than
  // the spring overshoot — the toggle is still operable, just non-animated.
  const prefersReducedMotion = useReducedMotion();
  const annual = billing === 'annual';

  return (
    <div className="space-y-10">
      {/* Toggle */}
      <div className="flex items-center justify-center gap-4">
        <span className={cn('text-sm font-medium', !annual ? 'text-foreground' : 'text-muted-foreground')}>
          Monthly
        </span>
        <button
          onClick={() => setBilling(annual ? 'monthly' : 'annual')}
          className="relative flex h-11 w-11 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          role="switch"
          aria-checked={annual}
          aria-label="Toggle billing period"
        >
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ backgroundColor: annual ? 'var(--primary)' : 'var(--muted)' }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: 'easeOut' }}
            className="relative block h-6 w-11 rounded-full border-2 border-primary"
          >
            {/* Position via `top-0.5` (2px) rather than `top-1/2 -translate-y-1/2`
                — motion's `animate={{ x: ... }}` sets its own `transform` style
                that overrides the Tailwind translateY centering, leaving the knob
                vertically off-centre. Track is h-6 (24px) with border-2; inner
                space is 20px; knob is h-4 (16px); 2px top/bottom = exact centre. */}
            <motion.span
              initial={false}
              animate={{ x: annual ? 20 : 2 }}
              transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 700, damping: 30, mass: 0.6 }}
              className="absolute top-0.5 left-0 block h-4 w-4 rounded-full bg-white dark:bg-foreground shadow"
            />
          </motion.span>
        </button>
        <span className={cn('text-sm font-medium', annual ? 'text-foreground' : 'text-muted-foreground')}>
          Annual
          <span className="ml-1.5 rounded-full border border-primary/30 px-2 py-0.5 text-xs text-primary font-semibold">
            Save 20%
          </span>
        </span>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {PLANS.map((plan) => (
          <Card
            key={plan.id}
            className={cn(
              'relative flex flex-col transition-all duration-300',
              plan.popular
                ? 'border-primary shadow-xl shadow-primary/10 ring-1 ring-primary/30 lg:scale-105 z-10'
                : 'opacity-90 hover:opacity-100 hover:border-primary/20 hover:shadow-md'
            )}
          >
            {plan.popular && (
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                <Badge className="bg-primary text-primary-foreground border-0 px-3 py-1 text-xs font-semibold">
                  Most Popular
                </Badge>
              </div>
            )}
            <CardHeader className="pb-4">
              <CardTitle className="text-xl">{plan.name}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
              <div className="mt-4">
                {plan.monthly !== null ? (
                  <>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-foreground font-mono">
                        ${billing === 'monthly' ? plan.monthly : plan.annual}
                      </span>
                      <span className="text-muted-foreground text-sm">/mo</span>
                    </div>
                    {billing === 'annual' && plan.annual !== null && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Billed annually: ${(plan.annual * 12).toLocaleString("en-US")}/yr
                      </p>
                    )}
                  </>
                ) : (
                  <span className="text-3xl font-bold text-foreground">Custom</span>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <ul className="space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm">
                    <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button variant={plan.ctaVariant} className={cn('w-full', plan.popular && 'shadow-lg shadow-primary/20')} asChild>
                <Link href={plan.href} prefetch={false}>{plan.cta}</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
