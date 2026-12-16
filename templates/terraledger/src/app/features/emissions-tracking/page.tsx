import type { Metadata } from 'next';
import Link from 'next/link';
import { Activity, BarChart3, Database, Zap, ShieldCheck, ArrowRight } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
export const metadata: Metadata = {
  alternates: { canonical: '/features/emissions-tracking/' },
  title: 'Emissions Tracking',
  description:
    'Monitor Scope 1, 2, and 3 emissions with automated data collection, real-time dashboards, and GHG Protocol-aligned calculations.',
};

const CAPABILITIES = [
  {
    icon: Activity,
    title: 'Scope 1: Direct emissions',
    description:
      'Track emissions from owned or controlled sources: on-site combustion, company fleet, refrigerant leakage. Automated fuel-to-CO2e conversion with DEFRA and EPA factors.',
  },
  {
    icon: Zap,
    title: 'Scope 2: Energy indirect',
    description:
      'Dual reporting (location-based and market-based) for purchased electricity, steam, heating, and cooling. Smart meter integration for half-hourly granularity.',
  },
  {
    icon: Database,
    title: 'Scope 3: Value chain',
    description:
      'All 15 GHG Protocol categories supported. Spend-based, activity-based, and hybrid calculation methods. Supplier-specific data collection portal included.',
  },
  {
    icon: BarChart3,
    title: 'Automated data collection',
    description:
      'Connect ERPs, utility APIs, IoT sensors, and travel booking systems. Data flows in automatically, with no spreadsheets, no manual entry.',
  },
  {
    icon: ShieldCheck,
    title: 'Audit-ready provenance',
    description:
      'Every number links back to its source data, emission factor, methodology, and approval chain. Built for external assurance from day one.',
  },
] as const;

const METRICS = [
  { value: '15', label: 'Scope 3 categories' },
  { value: '400+', label: 'Emission factors' },
  { value: '<5 min', label: 'Data refresh' },
  { value: 'Traceable', label: 'Every calculation' },
] as const;

export default function EmissionsTrackingPage() {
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
          <Badge variant="secondary" className="mb-4">Emissions Tracking</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            Scope 1, 2 &amp; 3 emissions, measured, not estimated
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Automated data collection from your ERP, utilities, and supply chain. GHG
            Protocol-aligned calculations your auditors will trust.
          </p>
          <div className="flex gap-3 justify-center mt-8">
            <Button asChild>
              <Link href="/register/">Start free trial</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/contact/">Talk to sales</Link>
            </Button>
          </div>
        </section>

        {/* Metrics bar */}
        <section className="bg-surface-2" style={{ paddingTop: 'clamp(2rem, 4vh, 4rem)', paddingBottom: 'clamp(2rem, 4vh, 4rem)' }}>
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {METRICS.map((m) => (
                <div key={m.label}>
                  <p className="text-3xl font-bold text-primary tabular-nums">{m.value}</p>
                  <p className="text-sm text-muted-foreground mt-1">{m.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
          style={{
            paddingTop: 'clamp(3rem, 6vh, 8rem)',
            paddingBottom: 'clamp(3rem, 6vh, 8rem)',
          }}
        >
          <h2 className="text-2xl font-bold text-center mb-12">Full-spectrum emissions monitoring</h2>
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
              See your full carbon footprint in days, not months
            </h2>
            <p className="text-primary-foreground/80 mb-6 max-w-lg mx-auto">
              Connect your data sources and get your first baseline report within a week.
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
