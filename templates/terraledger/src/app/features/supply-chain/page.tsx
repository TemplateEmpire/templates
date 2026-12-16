import type { Metadata } from 'next';
import Link from 'next/link';
import { Truck, Users, BarChart3, Mail, ShieldCheck, ArrowRight } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  alternates: { canonical: '/features/supply-chain/' },
  title: 'Supply Chain Emissions',
  description:
    'Track Scope 3 supply chain emissions, score suppliers, and collect primary data at scale with automated engagement workflows.',
};

const CAPABILITIES = [
  {
    icon: Truck,
    title: 'Scope 3 category mapping',
    description:
      'All 15 GHG Protocol Scope 3 categories supported. Automatic classification of procurement data into the right upstream and downstream categories.',
  },
  {
    icon: Users,
    title: 'Supplier engagement portal',
    description:
      'Lightweight, mobile-friendly forms for suppliers to submit their own emissions data. No login required, just a secure link.',
  },
  {
    icon: Mail,
    title: 'Automated outreach',
    description:
      'Batch email campaigns with pre-built templates to request data from hundreds of suppliers. Track response rates and follow up automatically.',
  },
  {
    icon: BarChart3,
    title: 'Supplier scoring',
    description:
      'Score suppliers by emission intensity, data quality, and engagement level. Identify high-impact vendors and prioritise decarbonisation efforts.',
  },
  {
    icon: ShieldCheck,
    title: 'Primary vs. estimated data',
    description:
      'Clear distinction between supplier-reported primary data and spend-based estimates. Track your primary data coverage rate over time.',
  },
] as const;

const STATS = [
  { value: '15', label: 'Scope 3 categories' },
  { value: '72%', label: 'Avg. response rate' },
  { value: '3x', label: 'Faster data collection' },
  { value: '100%', label: 'Audit trail coverage' },
] as const;

const STEPS = [
  {
    step: '01',
    title: 'Upload supplier list',
    description: `Import your vendor master from your ERP or upload a CSV. ${SITE_CONFIG.name} maps each supplier to Scope 3 categories automatically.`,
  },
  {
    step: '02',
    title: 'Send data requests',
    description: 'Select suppliers and send pre-built questionnaires. Suppliers respond via a simple web form. No account needed.',
  },
  {
    step: '03',
    title: 'Review & validate',
    description: 'Incoming data is cross-referenced against industry benchmarks. Flag outliers, request clarifications, and approve submissions.',
  },
  {
    step: '04',
    title: 'Calculate & report',
    description: `${SITE_CONFIG.name} calculates Scope 3 totals using primary data where available and spend-based estimates for the rest.`,
  },
] as const;

export default function SupplyChainPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        {/* Hero */}
        <section
          className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center"
          style={{
            paddingTop: 'clamp(3rem, 6vh, 8rem)',
            paddingBottom: 'clamp(3rem, 6vh, 8rem)',
          }}
        >
          <Badge variant="secondary" className="mb-4">Supply Chain</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            Your supply chain is 70% of your footprint. Measure it.
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Collect primary data from suppliers at scale, score vendors by emission
            intensity, and replace estimates with real numbers.
          </p>
          <div className="flex gap-3 justify-center mt-8">
            <Button asChild>
              <Link href="/register/">Start free trial</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/supply-chain/">See the dashboard</Link>
            </Button>
          </div>
        </section>

        {/* Stats */}
        <section className="bg-surface-2" style={{ paddingTop: 'clamp(2rem, 4vh, 4rem)', paddingBottom: 'clamp(2rem, 4vh, 4rem)' }}>
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {STATS.map((s) => (
                <div key={s.label}>
                  <p className="text-3xl font-bold text-primary tabular-nums">{s.value}</p>
                  <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8"
          style={{
            paddingTop: 'clamp(3rem, 6vh, 8rem)',
            paddingBottom: 'clamp(3rem, 6vh, 8rem)',
          }}
        >
          <h2 className="text-2xl font-bold text-center mb-12">How it works</h2>
          <div className="space-y-8">
            {STEPS.map((step) => (
              <div key={step.step} className="flex items-start gap-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
                  {step.step}
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mt-1">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Capabilities */}
        <section className="bg-surface-2" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-center mb-12">Built for complex supply chains</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {CAPABILITIES.map((cap) => (
                <Card key={cap.title}>
                  <CardContent className="p-6 space-y-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                      <cap.icon className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground">{cap.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{cap.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section
          className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center"
          style={{
            paddingTop: 'clamp(3rem, 6vh, 8rem)',
            paddingBottom: 'clamp(3rem, 6vh, 8rem)',
          }}
        >
          <div className="rounded-2xl bg-primary p-10">
            <h2 className="text-2xl font-bold text-primary-foreground mb-3">
              Replace Scope 3 estimates with real supplier data
            </h2>
            <p className="text-primary-foreground/80 mb-6 max-w-lg mx-auto">
              Start collecting primary data from your top suppliers this week.
            </p>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/register/">
                Get started <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
