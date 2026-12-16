/* DEMO_CONTENT — This file contains fictional placeholder legal content.
   Replace all claims, sub-processors, data residency statements, and third-party
   references with your actual privacy policy before production use. */

import type { Metadata } from 'next';
import Link from 'next/link';
import { Building2, ShieldCheck, Users, Globe, Server, HeadphonesIcon, ArrowRight } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  alternates: { canonical: '/solutions/enterprise/' },
  title: 'Enterprise Solution',
  description:
    'Carbon accounting for large corporations. Multi-entity consolidation, SSO, dedicated infrastructure, and SLA-backed support.',
};

const FEATURES = [
  {
    icon: Building2,
    title: 'Multi-entity consolidation',
    description:
      'Roll up emissions data across subsidiaries, business units, and geographies into a single corporate view with inter-company elimination.',
  },
  {
    icon: ShieldCheck,
    title: 'SSO & advanced security',
    description:
      'SAML/OIDC single sign-on, SCIM provisioning, role-based access control, and IP allow-listing. Security architecture designed for SOC 2 Type II compliance.',
  },
  {
    icon: Users,
    title: 'Unlimited users',
    description:
      'No per-seat pricing. Give every sustainability manager, finance lead, and procurement officer the access they need.',
  },
  {
    icon: Server,
    title: 'Dedicated infrastructure',
    description:
      'Isolated compute, dedicated database, and region-specific data residency. Available in EU, US, and APAC.',
  },
  {
    icon: Globe,
    title: 'Global supply chain',
    description:
      'Manage thousands of suppliers across dozens of countries. Localised questionnaires, multi-language support, and timezone-aware deadlines.',
  },
  {
    icon: HeadphonesIcon,
    title: 'Named implementation lead',
    description:
      `A dedicated ${SITE_CONFIG.name} expert guides your onboarding, data migration, and first report. Ongoing priority support with 4-hour SLA.`,
  },
] as const;

const LOGOS = [
  'Northgate Steel',
  'Boreal',
  'Verdaco House',
  'Anvil',
  'Gravity',
  'Helio Labs',
] as const;

export default function EnterpriseSolutionPage() {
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
          <Badge variant="secondary" className="mb-4">Enterprise</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            Carbon accounting at corporate scale
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Multi-entity consolidation, dedicated infrastructure, and a named
            implementation lead, built for organisations with complex reporting
            obligations.
          </p>
          <div className="flex gap-3 justify-center mt-8">
            <Button asChild>
              <Link href="/contact/">Talk to sales</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/pricing/">See pricing</Link>
            </Button>
          </div>
        </section>

        {/* Trust bar */}
        <section className="border-y border-border" style={{ paddingTop: 'clamp(2rem, 3vh, 3rem)', paddingBottom: 'clamp(2rem, 3vh, 3rem)' }}>
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs text-muted-foreground text-center mb-4 uppercase tracking-wider font-medium">
              Trusted by sustainability teams at
            </p>
            <div className="flex flex-wrap justify-center gap-6">
              {LOGOS.map((logo) => (
                <span key={logo} className="text-sm font-medium text-muted-foreground">{logo}</span>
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
          <h2 className="text-2xl font-bold text-center mb-12">Built for large organisations</h2>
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
              Ready for enterprise-grade carbon accounting?
            </h2>
            <p className="text-primary-foreground/80 mb-6 max-w-lg mx-auto">
              Our team will scope your requirements, plan the data migration, and have
              you reporting within 8 weeks.
            </p>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/contact/">
                Schedule a call <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
