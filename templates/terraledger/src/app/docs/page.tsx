import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, Database, Calculator, FileText, Code2, Plug, Leaf, Truck, Beaker } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  alternates: { canonical: '/docs/' },
  title: 'Documentation',
  description:
    `Learn how to connect data sources, run calculations, and generate CSRD-ready reports with ${SITE_CONFIG.name}.`,
};

const SIDEBAR_NAV = [
  { icon: BookOpen,    label: 'Getting Started',   href: '#getting-started',   active: true  },
  { icon: Database,    label: 'Data Collection',   href: '#data-collection',   active: false },
  { icon: Beaker,      label: 'Emission Factors',  href: '#emission-factors',  active: false },
  { icon: Calculator,  label: 'Calculations',      href: '#calculations',      active: false },
  { icon: Truck,       label: 'Supply Chain',      href: '#supply-chain',      active: false },
  { icon: Leaf,        label: 'Carbon Offsets',    href: '#carbon-offsets',    active: false },
  { icon: FileText,    label: 'Reporting',         href: '#reporting',         active: false },
  { icon: Code2,       label: 'API Reference',     href: '#api-reference',     active: false },
  { icon: Plug,        label: 'Integrations',      href: '#integrations',      active: false },
] as const;

const QUICKSTART = [
  {
    id: 'connect',
    title: '1. Connect your data',
    description:
      'Link your ERP, utility providers, and travel management systems through our 5-step data pipeline with built-in validation and anomaly detection.',
    href: '#data-collection',
    link: 'Data Collection guide →',
  },
  {
    id: 'baseline',
    title: '2. Review your baseline',
    description:
      'Auto-calculates your Scope 1, 2, and 3 baseline using our 15-factor emission factor library aligned with GHG Protocol. Review, adjust, and approve.',
    href: '#calculations',
    link: 'Calculation methodology →',
  },
  {
    id: 'report',
    title: '3. Generate your report',
    description:
      'Select a reporting framework (CSRD, GHG Protocol, or TCFD) and generate a board-ready PDF with full supply chain emissions breakdown in one click.',
    href: '#reporting',
    link: 'Reporting guide →',
  },
  {
    id: 'automate',
    title: '4. Automate with the API',
    description:
      'Use our REST API to push emissions data programmatically and pull reports into your existing BI tools.',
    href: '#api-reference',
    link: 'API Reference →',
  },
] as const;

const EXTRA_SECTIONS = [
  { id: 'data-collection',  title: 'Data Collection'  },
  { id: 'emission-factors', title: 'Emission Factors' },
  { id: 'calculations',     title: 'Calculations'     },
  { id: 'supply-chain',     title: 'Supply Chain'     },
  { id: 'carbon-offsets',   title: 'Carbon Offsets'   },
  { id: 'reporting',        title: 'Reporting'        },
  { id: 'api-reference',    title: 'API Reference'    },
  { id: 'integrations',     title: 'Integrations'     },
] as const;

export default function DocsPage() {
  return (
    <>
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
        <div className="flex gap-12">
          {/* Sidebar */}
          <aside className="hidden lg:block w-56 shrink-0">
            <div className="sticky top-24 space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-3">
                Contents
              </p>
              {SIDEBAR_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                    item.active
                      ? 'bg-accent text-accent-foreground font-medium'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              ))}
            </div>
          </aside>

          {/* Main content */}
          <main id="main-content" className="flex-1 min-w-0">
            <div id="getting-started" className="mb-10">
              <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">
                Documentation
              </p>
              <h1 className="text-3xl font-bold text-foreground mb-3">
                Getting Started with {SITE_CONFIG.name}
              </h1>
              <p className="text-muted-foreground leading-relaxed mb-8 max-w-2xl">
                {SITE_CONFIG.name} automates your entire carbon accounting workflow, from raw data
                ingestion to auditor-ready board reports. Follow these four steps to go live in
                under a week.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-12">
                {QUICKSTART.map((card) => (
                  <Card key={card.id} className="hover:border-primary/50 transition-colors">
                    <CardContent className="p-5">
                      <p className="font-semibold text-foreground mb-2">{card.title}</p>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                        {card.description}
                      </p>
                      <Link href={card.href} className="text-sm text-primary font-medium hover:underline">
                        {card.link}
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {EXTRA_SECTIONS.map((section, i) => (
              <div
                key={section.id}
                id={section.id}
                className="mb-10 pt-8 border-t border-border"
              >
                <h2 className="text-xl font-bold text-foreground mb-3">{section.title}</h2>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-2xl">
                  Full {section.title.toLowerCase()} documentation is available inside the platform.
                  Log in to access interactive guides, video walkthroughs, and your team&apos;s
                  private knowledge base.
                </p>
                {i === 2 && (
                  <div className="mt-4">
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/register/">Access API docs →</Link>
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </main>
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
