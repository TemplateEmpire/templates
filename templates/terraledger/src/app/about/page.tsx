/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */

import type { Metadata } from 'next';
import { BarChart3, Eye, Leaf } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { AboutCounters } from '@/components/marketing/about-counters';
import { Card, CardContent } from '@/components/ui/card';
import { SITE_CONFIG } from '@/config/site';
import { DEMO_TEAM } from '@/lib/demo-personas';

export const metadata: Metadata = {
  alternates: { canonical: '/about/' },
  title: 'About',
  description: 'We are building the financial infrastructure for a net-zero economy.',
};

// CUSTOMISE: placeholder team bios sourced from demo-personas.ts — the
// single source of truth for every fictional persona in the kit.
// Replace every field with real team members before publishing. Shipping
// with these placeholders risks misrepresentation of employment history
// and credentials (legal/defamation exposure).
const TEAM = DEMO_TEAM;

const VALUES = [
  {
    icon: Leaf,
    title: 'Scientific rigour',
    description:
      'Every calculation follows peer-reviewed methodology. Our science team publishes our methodologies openly so they can be scrutinised.',
  },
  {
    icon: Eye,
    title: 'Radical transparency',
    description:
      'We are open about our methodology, our data, and our limitations. No greenwashing, ever.',
  },
  {
    icon: BarChart3,
    title: 'Built for scale',
    description:
      'Designed for the largest supply chains on earth: thousands of suppliers, millions of data points, one source of truth.',
  },
] as const;

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        {/* Hero */}
        <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            Building the financial infrastructure for a net-zero economy
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            We started {SITE_CONFIG.name} because we believed sustainability reporting should be as
            rigorous, and as simple, as financial reporting.
          </p>
        </section>

        <AboutCounters />

        {/* Story */}
        <section className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-2xl font-bold mb-6">Our story</h2>
          <div className="space-y-5 text-muted-foreground leading-relaxed">
            <p>
              {SITE_CONFIG.name} was founded in 2021 by Daniel Park and Marcus Reid
              after watching companies spend months in spreadsheets trying to meet a growing tide of mandatory
              disclosure requirements, and still producing reports their boards couldn&apos;t rely
              on. The EU&apos;s Corporate Sustainability Reporting Directive (CSRD) was the catalyst:
              50,000+ companies would need auditable, board-grade emissions data by 2025, and the
              tooling simply didn&apos;t exist.
            </p>
            <p>
              We built {SITE_CONFIG.name} to be the emissions ledger at the heart of every
              company&apos;s sustainability function, automatically ingesting data from ERPs,
              utilities, and supply chains, applying GHG Protocol-aligned calculations, and
              generating CSRD- and TCFD-ready reports fit for external assurance.
            </p>
          </div>
        </section>

        {/* Team */}
        <section className="bg-surface-2 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold mb-10 text-center">Meet the team</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {TEAM.map((member) => (
                <Card key={member.name}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${member.color} text-primary-foreground font-bold text-sm`}
                      >
                        {member.initials}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{member.name}</p>
                        <p className="text-xs text-primary font-medium mt-0.5">{member.role}</p>
                        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                          {member.bio}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-2xl font-bold text-center mb-12">What we believe</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {VALUES.map((value) => (
              <div key={value.title} className="text-center space-y-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <value.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">{value.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
