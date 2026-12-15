/* DEMO_CONTENT */
/* Replace before shipping publicly. See CUSTOMIZATION.md section 6. */
'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { BILLING_PLAN_CATALOG } from '@/lib/billing/plans';

type BillingCycle = 'monthly' | 'annual';

interface Row {
  label: string;
  values: string[];
  category?: boolean;
}

const tiers = BILLING_PLAN_CATALOG.map((plan) => ({
  ...plan,
  prices: {
    monthly: {
      price: formatCurrency(plan.priceMonthlyCents),
      period: '/mo',
      note: plan.priceMonthlyCents === 0 ? 'No card required' : 'Billed monthly',
    },
    annual: {
      price: formatCurrency(plan.priceAnnualCents),
      period: '/yr',
      note: plan.priceAnnualCents === 0 ? 'No card required' : 'Two months free',
    },
  },
}));

const rows: Row[] = [
  categoryRow('Usage'),
  planRow('API calls / month', (plan) => formatNumber(plan.limits.apiCallsPerMonth)),
  planRow('API keys', (plan) => formatNumber(plan.limits.apiKeys)),
  planRow('Storage', (plan) => formatStorage(plan.limits.storageMb)),
  categoryRow('Features'),
  staticRow('Dashboard & analytics', '\u2713'),
  staticRow('Dark mode', '\u2713'),
  planRow('Webhooks', (plan) =>
    plan.limits.webhooks === 0 ? '-' : `Up to ${formatNumber(plan.limits.webhooks)}`,
  ),
  categoryRow('Support'),
  planRow('Support tier', (plan) => plan.marketing.responseTime),
  planRow('Email support', (plan) => (plan.marketing.emailSupport ? '\u2713' : '-')),
  planRow('Dedicated support', (plan) =>
    plan.features.includes('Dedicated support') ? '\u2713' : '-',
  ),
];

function valueClassName(value: string) {
  if (value === '\u2713') return 'font-medium text-secondary';
  if (value === '-') return 'text-muted-foreground/40';
  return 'text-foreground';
}

function categoryRow(label: string): Row {
  return { label, values: [], category: true };
}

function staticRow(label: string, value: string): Row {
  return { label, values: tiers.map(() => value) };
}

function planRow(
  label: string,
  value: (plan: (typeof BILLING_PLAN_CATALOG)[number]) => string,
): Row {
  return { label, values: BILLING_PLAN_CATALOG.map(value) };
}

function formatCurrency(cents: number) {
  return `$${Math.round(cents / 100).toLocaleString('en-US')}`;
}

function formatNumber(value: number) {
  return value.toLocaleString('en-US');
}

function formatStorage(storageMb: number) {
  if (storageMb < 1000) return `${storageMb} MB`;
  return `${Math.round(storageMb / 1000)} GB`;
}

export function PricingTable() {
  const ref = useRef<HTMLDivElement>(null);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.classList.add('is-visible');
          observer.disconnect();
        }
      },
      { rootMargin: '-80px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="px-6 py-16 sm:px-12 sm:py-24">
      <div ref={ref} className="animate-on-scroll mx-auto max-w-4xl">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl tracking-tight text-foreground sm:text-3xl">
              Pricing
            </h2>
            <p className="mt-2 text-muted-foreground">
              Compare plans side by side. Annual billing saves 17%.
            </p>
          </div>

          <div
            aria-label="Billing cycle"
            className="inline-flex w-fit rounded-lg border border-border bg-muted/30 p-1"
            role="group"
          >
            {(['monthly', 'annual'] as const).map((cycle) => (
              <button
                key={cycle}
                type="button"
                aria-pressed={billingCycle === cycle}
                className={`rounded-md px-4 py-2 text-sm font-medium capitalize transition-colors ${
                  billingCycle === cycle
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => setBillingCycle(cycle)}
              >
                {cycle}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-6 sm:hidden">
          {tiers.map((tier, tierIndex) => {
            const price = tier.prices[billingCycle];
            return (
              <div key={tier.slug} className="rounded-xl border border-border/60 bg-card p-5">
                <div className="mb-4 text-center">
                  <div className="text-lg font-medium text-foreground">{tier.name}</div>
                  <div className="mt-1 text-2xl font-semibold text-foreground">
                    {price.price}
                    <span className="text-sm font-normal text-muted-foreground">
                      {price.period}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{price.note}</p>
                </div>
                <dl className="space-y-2 text-sm">
                  {rows
                    .filter((row) => !row.category)
                    .map((row) => {
                      const value = row.values[tierIndex] ?? '';
                      return (
                        <div key={row.label} className="flex items-center justify-between gap-2">
                          <dt className="text-muted-foreground">{row.label}</dt>
                          <dd className={valueClassName(value)}>{value}</dd>
                        </div>
                      );
                    })}
                </dl>
                <div className="mt-5 text-center">
                  <Button
                    asChild
                    variant={tier.slug === 'pro' ? 'default' : 'outline'}
                    size="sm"
                    className="w-full"
                  >
                    <Link href="/register">
                      {tier.slug === 'free' ? 'Sign up free' : `Start with ${tier.name}`}
                    </Link>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 hidden sm:block">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className="w-[40%] border-b-2 border-border p-3 text-left font-medium text-muted-foreground" />
                {tiers.map((tier) => {
                  const price = tier.prices[billingCycle];
                  return (
                    <th
                      key={tier.slug}
                      className="border-b-2 border-border p-3 text-center font-medium"
                    >
                      <div className="text-base text-foreground">{tier.name}</div>
                      <div className="mt-0.5 text-sm text-muted-foreground">
                        {price.price}
                        <span className="text-xs">{price.period}</span>
                      </div>
                      <div className="mt-1 text-xs font-normal text-muted-foreground/70">
                        {price.note}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) =>
                row.category ? (
                  <tr key={row.label}>
                    <td
                      colSpan={4}
                      className="pb-2 pt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                    >
                      {row.label}
                    </td>
                  </tr>
                ) : (
                  <tr key={row.label} className="border-b border-border/50">
                    <td className="py-3 pr-4 text-foreground">{row.label}</td>
                    {row.values.map((value, index) => (
                      <td key={index} className="py-3 text-center text-muted-foreground">
                        <span className={valueClassName(value)}>{value}</span>
                      </td>
                    ))}
                  </tr>
                ),
              )}
              <tr>
                <td className="pt-6" />
                {tiers.map((tier) => (
                  <td key={tier.slug} className="pt-6 text-center">
                    <Button asChild variant={tier.slug === 'pro' ? 'default' : 'outline'} size="sm">
                      <Link href="/register">
                        {tier.slug === 'free' ? 'Sign up free' : `Start with ${tier.name}`}
                      </Link>
                    </Button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
