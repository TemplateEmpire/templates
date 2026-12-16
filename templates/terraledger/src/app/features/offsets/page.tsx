import type { Metadata } from 'next';
import Link from 'next/link';
import { TreePine, ShieldCheck, BarChart3, Globe, Archive, ArrowRight } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
export const metadata: Metadata = {
  alternates: { canonical: '/features/offsets/' },
  title: 'Carbon Offsets',
  description:
    'Manage your carbon credit portfolio, track retirements, and ensure offset quality with registry-verified projects.',
};

/* DEMO_CONTENT
 * The "Registry verification" capability previously named Verra (VCS),
 * Gold Standard, ACR, and CAR — all real trademarked carbon-credit
 * certifiers — as if integration was a SHIPPED CAPABILITY. On a TEMPLATE
 * this is direct trademark misuse + materially false advertising under
 * FTC Green Guides §260.16, UK CMA Green Claims Code §4, and the EU
 * Empowering Consumers Directive (2024/825). Replaced with a
 * sample placeholder. Confirm registry access and certification
 * before claiming verification. */
const CAPABILITIES = [
  {
    icon: TreePine,
    title: 'Portfolio management',
    description:
      'View all carbon credits in one dashboard: type, vintage, registry, verification status, tonnes, and price per tonne.',
  },
  {
    icon: ShieldCheck,
    title: 'Registry verification',
    // Rendered copy MUST NOT name specific registries (VCS / Gold Standard /
    // ACR / CAR) — those are real trademarks. Developer fills in only the
    // registries they have working integrations with.
    description:
      'Connect your carbon-credit registry accounts to pull verification status, vintages, and retirement records into one portfolio view. Confirm registry access and certification before claiming verification.',
  },
  {
    icon: Archive,
    title: 'Retirement tracking',
    description:
      'Track which credits have been retired and against which reporting period. Full audit trail for disclosure compliance.',
  },
  {
    icon: BarChart3,
    title: 'Quality scoring',
    description:
      'Proprietary quality score based on additionality, permanence, co-benefits, and methodology rigour. Avoid low-quality credits.',
  },
  {
    icon: Globe,
    title: 'Co-benefits mapping',
    description:
      'See the SDG co-benefits of each project: biodiversity, community development, clean water, and more.',
  },
] as const;

const PROJECT_TYPES = [
  { name: 'Reforestation & afforestation', description: 'Tree planting and forest restoration projects with long-term carbon sequestration.' },
  { name: 'Renewable energy', description: 'Wind, solar, and hydroelectric projects displacing fossil fuel generation.' },
  { name: 'Improved cookstoves', description: 'Clean cooking technology reducing fuel consumption and indoor air pollution.' },
  { name: 'Direct air capture', description: 'Engineered removal of CO2 from ambient air with permanent geological storage.' },
  { name: 'Avoided deforestation (REDD+)', description: 'Protecting existing forests from conversion to agriculture or development.' },
  { name: 'Blue carbon', description: 'Mangrove, seagrass, and salt marsh restoration for coastal carbon sequestration.' },
] as const;

export default function OffsetsPage() {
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
          <Badge variant="secondary" className="mb-4">Carbon Offsets</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            Offset with confidence. Retire with proof.
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Manage your carbon credit portfolio, verify project quality, and track
            retirements against your reporting periods, all in one place.
          </p>
          <div className="flex gap-3 justify-center mt-8">
            <Button asChild>
              <Link href="/register/">Start free trial</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/offsets/">See the dashboard</Link>
            </Button>
          </div>
        </section>

        {/* Capabilities */}
        <section className="bg-surface-2" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-center mb-12">Complete offset lifecycle management</h2>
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

        {/* Project types */}
        <section
          className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8"
          style={{
            paddingTop: 'clamp(3rem, 6vh, 8rem)',
            paddingBottom: 'clamp(3rem, 6vh, 8rem)',
          }}
        >
          <h2 className="text-2xl font-bold text-center mb-12">Supported project types</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {PROJECT_TYPES.map((pt) => (
              <div key={pt.name} className="rounded-xl border border-border p-5 space-y-2">
                <h3 className="font-semibold text-foreground text-sm">{pt.name}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{pt.description}</p>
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
              Build a carbon credit portfolio you can defend
            </h2>
            <p className="text-primary-foreground/80 mb-6 max-w-lg mx-auto">
              Quality-scored projects, registry-verified retirements, full audit trail.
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
