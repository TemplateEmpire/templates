import type { Metadata } from 'next';
import Link from 'next/link';
import { Rocket, Clock, BarChart3, BookOpen, Zap, ArrowRight } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  alternates: { canonical: '/solutions/mid-market/' },
  title: 'Mid-Market Solution',
  description:
    'Start your sustainability journey with guided onboarding, pre-built templates, and a clear path from first baseline to CSRD compliance.',
};

const FEATURES = [
  {
    icon: Rocket,
    title: 'Guided onboarding',
    description:
      'Step-by-step setup wizard that walks you from connecting your first data source to publishing your baseline report in under two weeks.',
  },
  {
    icon: Clock,
    title: 'First report in 14 days',
    description:
      'Pre-configured templates for common mid-market industries: manufacturing, retail, tech, and professional services.',
  },
  {
    icon: BarChart3,
    title: 'Scope 1, 2, and key Scope 3',
    description:
      'Start with the scopes that matter most. Expand to all 15 Scope 3 categories as your programme matures.',
  },
  {
    icon: BookOpen,
    title: 'Regulatory roadmap',
    description:
      'Built-in timeline showing which regulations apply to you, when they take effect, and exactly which data you need to collect.',
  },
  {
    icon: Zap,
    title: 'Affordable scaling',
    description:
      'Transparent per-entity pricing that grows with you. No surprise costs, no per-seat charges, no hidden platform fees.',
  },
] as const;

const JOURNEY = [
  {
    phase: 'Month 1',
    title: 'Baseline',
    description: 'Connect data sources, calculate your first Scope 1 and 2 emissions, and set organisational boundaries.',
  },
  {
    phase: 'Month 2-3',
    title: 'Expand',
    description: 'Add key Scope 3 categories (business travel, commuting, purchased goods). Begin supplier data collection.',
  },
  {
    phase: 'Month 4-6',
    title: 'Report',
    description: 'Generate your first CSRD-aligned or GHG Protocol report. Set reduction targets aligned to SBTi.',
  },
  {
    phase: 'Ongoing',
    title: 'Improve',
    description: 'Track progress against targets, improve data quality, expand categories, and automate annual reporting.',
  },
] as const;

export default function MidMarketPage() {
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
          <Badge variant="secondary" className="mb-4">Mid-Market</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            Start your sustainability journey the right way
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Guided onboarding, pre-built industry templates, and a clear path from
            first baseline to full CSRD compliance.
          </p>
          <div className="flex gap-3 justify-center mt-8">
            <Button asChild>
              <Link href="/register/">Start free trial</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/pricing/">See pricing</Link>
            </Button>
          </div>
        </section>

        {/* Journey */}
        <section className="bg-surface-2" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-center mb-12">Your path to compliance</h2>
            <div className="space-y-8">
              {JOURNEY.map((step) => (
                <div key={step.phase} className="flex items-start gap-5">
                  <div className="flex h-10 shrink-0 items-center justify-center rounded-full bg-primary px-3 text-primary-foreground font-bold text-xs whitespace-nowrap">
                    {step.phase}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{step.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mt-1">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
          style={{
            paddingTop: 'clamp(3rem, 6vh, 8rem)',
            paddingBottom: 'clamp(3rem, 6vh, 8rem)',
          }}
        >
          <h2 className="text-2xl font-bold text-center mb-12">Designed for growing companies</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat) => (
              <Card key={feat.title}>
                <CardContent className="p-6 space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                    <feat.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">{feat.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feat.description}</p>
                </CardContent>
              </Card>
            ))}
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
              From zero to audit-ready in 14 days
            </h2>
            <p className="text-primary-foreground/80 mb-6 max-w-lg mx-auto">
              No consultants needed. {SITE_CONFIG.name} guides you through every step.
            </p>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/register/">
                Start your free trial <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
