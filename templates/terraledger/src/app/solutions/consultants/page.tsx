/* DEMO_CONTENT — This file contains fictional placeholder legal content.
   Replace all claims, sub-processors, data residency statements, and third-party
   references with your actual privacy policy before production use. */

import type { Metadata } from 'next';
import Link from 'next/link';
import { Users, FolderKanban, FileText, BarChart3, Lock, ArrowRight } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  alternates: { canonical: '/solutions/consultants/' },
  title: 'For Consultants',
  description:
    'Manage multiple client carbon accounts from a single workspace. White-label reports, client portals, and bulk data management.',
};

const FEATURES = [
  {
    icon: FolderKanban,
    title: 'Multi-client workspace',
    description:
      'Manage dozens of client engagements from a single dashboard. Switch between clients instantly without logging out.',
  },
  {
    icon: FileText,
    title: 'White-label reports',
    description:
      'Generate branded reports with your consultancy logo, colours, and contact details. Your clients see your brand, not ours.',
  },
  {
    icon: Users,
    title: 'Client portal',
    description:
      'Give each client a read-only portal to view their emissions data, download reports, and track progress against targets.',
  },
  {
    icon: BarChart3,
    title: 'Cross-client benchmarking',
    description:
      'Compare emissions intensity across your client portfolio. Identify best practices and share anonymised benchmarks.',
  },
  {
    icon: Lock,
    title: 'Data isolation',
    description:
      'Complete data isolation between clients. Enterprise-grade security architecture designed for SOC 2 compliance ensures no cross-contamination of sensitive emissions data.',
  },
] as const;

const USE_CASES = [
  {
    title: 'Annual GHG inventory',
    description: 'Streamline the data collection, calculation, and reporting workflow for annual corporate carbon footprints.',
  },
  {
    title: 'CSRD readiness assessment',
    description: `Assess client readiness for CSRD, identify data gaps, and build a roadmap to compliance using ${SITE_CONFIG.name} templates.`,
  },
  {
    title: 'SBTi target setting',
    description: 'Model reduction pathways, set science-based targets, and track client progress against committed trajectories.',
  },
  {
    title: 'Supply chain decarbonisation',
    description: 'Run supplier engagement campaigns across your client portfolio and collect primary Scope 3 data at scale.',
  },
] as const;

export default function ConsultantsPage() {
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
          <Badge variant="secondary" className="mb-4">For Consultants</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            Scale your practice. Not your headcount.
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Manage multiple client carbon accounts from one workspace. White-label
            reports, client portals, and bulk data management, built for sustainability
            consultancies.
          </p>
          <div className="flex gap-3 justify-center mt-8">
            <Button asChild>
              <Link href="/contact/">Become a partner</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/pricing/">See pricing</Link>
            </Button>
          </div>
        </section>

        {/* Features */}
        <section className="bg-surface-2" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-center mb-12">Built for consultancies</h2>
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
          </div>
        </section>

        {/* Use cases */}
        <section
          className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8"
          style={{
            paddingTop: 'clamp(3rem, 6vh, 8rem)',
            paddingBottom: 'clamp(3rem, 6vh, 8rem)',
          }}
        >
          <h2 className="text-2xl font-bold text-center mb-12">Common engagements</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {USE_CASES.map((uc) => (
              <div key={uc.title} className="rounded-xl border border-border p-5 space-y-2">
                <h3 className="font-semibold text-foreground text-sm">{uc.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{uc.description}</p>
              </div>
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
              Join the {SITE_CONFIG.name} partner programme
            </h2>
            <p className="text-primary-foreground/80 mb-6 max-w-lg mx-auto">
              Preferred pricing, co-marketing, and early access to new features.
              Apply to become a certified partner.
            </p>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/contact/">
                Apply now <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
