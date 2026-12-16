import type { Metadata } from 'next';
import Link from 'next/link';
import { FileText, ShieldCheck, BarChart3, Globe, Clock, ArrowRight } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  alternates: { canonical: '/features/reporting/' },
  title: 'Reporting',
  description:
    'Generate CSRD, GHG Protocol, TCFD, and CDP-aligned reports. Enter data once, report everywhere.',
};

const FRAMEWORKS = [
  {
    name: 'CSRD',
    fullName: 'Corporate Sustainability Reporting Directive',
    description:
      `EU mandatory disclosure for 50,000+ companies. ${SITE_CONFIG.name} generates ESRS-compliant data points with full audit trail.`,
    status: 'Mandatory 2025',
  },
  {
    name: 'GHG Protocol',
    fullName: 'Greenhouse Gas Protocol',
    description:
      'The global standard for carbon accounting. Scope 1, 2, and 3 calculations aligned to the Corporate Standard and Scope 3 Standard.',
    status: 'Global standard',
  },
  {
    name: 'TCFD',
    fullName: 'Task Force on Climate-related Financial Disclosures',
    description:
      'Climate risk and opportunity reporting aligned to the four TCFD pillars: governance, strategy, risk management, metrics & targets.',
    status: 'Widely adopted',
  },
  {
    name: 'CDP',
    fullName: 'Carbon Disclosure Project',
    description:
      `Pre-populate your CDP questionnaire from ${SITE_CONFIG.name} data. Map responses to disclosure questions automatically.`,
    status: 'Annual cycle',
  },
  {
    name: 'SEC Climate',
    fullName: 'SEC Climate Disclosure Rule',
    description:
      'US-listed company climate risk disclosure. Scope 1 and 2 emissions data formatted for SEC filing requirements.',
    status: 'Coming 2026',
  },
  {
    name: 'ISSB / IFRS S2',
    fullName: 'International Sustainability Standards Board',
    description:
      'Global baseline for sustainability-related financial disclosures. Industry-specific metrics across 68 sub-industries.',
    status: 'Adopted 2024',
  },
] as const;

const FEATURES = [
  {
    icon: FileText,
    title: 'One-click report generation',
    description: `Select your framework, reporting period, and organisational boundary. ${SITE_CONFIG.name} compiles the report automatically.`,
  },
  {
    icon: ShieldCheck,
    title: 'Audit-ready output',
    description: 'Every figure links to source data, emission factor, methodology, and approval chain. No black boxes.',
  },
  {
    icon: Globe,
    title: 'Enter once, report everywhere',
    description: 'A single data model powers all frameworks. Update your data once and regenerate any report instantly.',
  },
  {
    icon: Clock,
    title: 'Deadline tracking',
    description: 'Built-in regulatory calendar with reminders for CSRD, CDP, SEC, and ISSB submission windows.',
  },
  {
    icon: BarChart3,
    title: 'Board-ready visualisations',
    description: 'Executive summary pages with trend charts, scope breakdowns, and target progress, ready for board packs.',
  },
] as const;

export default function ReportingPage() {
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
          <Badge variant="secondary" className="mb-4">Reporting</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            Enter data once. Report to every framework.
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            CSRD, GHG Protocol, TCFD, CDP, SEC, ISSB, {SITE_CONFIG.name} maps your emissions
            data to the right disclosure format automatically.
          </p>
          <div className="flex gap-3 justify-center mt-8">
            <Button asChild>
              <Link href="/register/">Start free trial</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/reports/">See sample report</Link>
            </Button>
          </div>
        </section>

        {/* Frameworks */}
        <section className="bg-surface-2" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-center mb-12">Supported frameworks</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {FRAMEWORKS.map((fw) => (
                <Card key={fw.name}>
                  <CardContent className="p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-lg text-foreground">{fw.name}</h3>
                      <Badge variant="outline" className="text-xs">{fw.status}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground font-medium">{fw.fullName}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{fw.description}</p>
                  </CardContent>
                </Card>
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
          <h2 className="text-2xl font-bold text-center mb-12">Reporting that works for you</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {FEATURES.map((feat) => (
              <div key={feat.title} className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <feat.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{feat.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mt-1">{feat.description}</p>
                </div>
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
              Stop juggling spreadsheets for every framework
            </h2>
            <p className="text-primary-foreground/80 mb-6 max-w-lg mx-auto">
              One platform. Six frameworks. Reports your board and auditors will trust.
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
