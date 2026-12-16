'use client';

/* DEMO_CONTENT — This page ships an illustrative integrations catalogue with
   third-party provider names (SAP, Salesforce, Oracle, etc.). Replace the
   INTEGRATIONS array with your real integration list before publishing.
   Provider logos are framed as "integrates with" — do not use them to imply
   endorsement or partnership. */

import { Suspense } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SITE_CONFIG } from '@/config/site';
import { cn } from '@/lib/utils';

type Category = 'All' | 'ERP & Finance' | 'Energy' | 'Data & Productivity';

interface Integration {
  name: string;
  description: string;
  category: Exclude<Category, 'All'>;
  letter: string;
  color: string;
  connected: boolean;
}

const INTEGRATIONS: Integration[] = [
  { name: 'SAP S/4HANA',         description: 'Sync procurement and logistics emission factors automatically.',            category: 'ERP & Finance',        letter: 'S', color: 'bg-[color:var(--scope-2)]',            connected: false },
  { name: 'Oracle NetSuite',      description: 'Map financial line items to emission categories in real time.',            category: 'ERP & Finance',        letter: 'O', color: 'bg-[color:var(--energy-diesel)]',      connected: false },
  { name: 'Microsoft Dynamics',   description: 'Pull Scope 3 supplier data directly from your Dynamics environment.',     category: 'ERP & Finance',        letter: 'M', color: 'bg-[color:var(--energy-offices)]',     connected: false },
  { name: 'Workday',              description: 'Integrate employee travel and facilities spend for Scope 3 accounting.',   category: 'ERP & Finance',        letter: 'W', color: 'bg-primary',                           connected: false },
  { name: 'Sage',                 description: 'Connect Sage 200 or Sage Intacct for SME-scale emission accounting.',     category: 'ERP & Finance',        letter: 'S', color: 'bg-[color:var(--scope-1)]',            connected: false },
  { name: 'Utility API',          description: 'Auto-fetch energy bills and invoices from 400+ utility providers.',       category: 'Energy',               letter: 'U', color: 'bg-[color:var(--scope-3)]',            connected: false },
  { name: 'IoT Sensor Networks',  description: 'Stream real-time energy consumption data from on-site sensors.',          category: 'Energy',               letter: 'I', color: 'bg-primary',                           connected: false },
  { name: 'Smart Meter Data',     description: 'Connect half-hourly smart meter reads for granular Scope 2 tracking.',    category: 'Energy',               letter: 'S', color: 'bg-[color:var(--scope-1)]',            connected: false },
  { name: 'RECs (I-REC)',         description: 'Import renewable energy certificates for market-based Scope 2.',          category: 'Energy',               letter: 'R', color: 'bg-[color:var(--positive)]',           connected: false },
  { name: 'Microsoft 365',        description: 'Capture commute, travel, and office data from M365 activity.',            category: 'Data & Productivity',  letter: 'M', color: 'bg-[color:var(--energy-offices)]',     connected: false },
  { name: 'Google Workspace',     description: 'Sync travel bookings and flight data via the Workspace calendar API.',    category: 'Data & Productivity',  letter: 'G', color: 'bg-destructive',                       connected: false },
  { name: 'Salesforce',           description: 'Map customer-facing activities to product lifecycle emissions.',          category: 'Data & Productivity',  letter: 'S', color: 'bg-[color:var(--scope-2)]',            connected: false },
  { name: 'Custom REST API',      description: 'Push any emissions data via our OpenAPI 3.1 specification.',              category: 'Data & Productivity',  letter: 'A', color: 'bg-[color:var(--energy-manufacturing)]',connected: false },
  { name: 'CSV / Excel Import',   description: 'Bulk import historical data using our standardised template.',            category: 'Data & Productivity',  letter: 'C', color: 'bg-[color:var(--scope-1)]',            connected: false },
];

const CATEGORIES: Category[] = ['All', 'ERP & Finance', 'Energy', 'Data & Productivity'];

function IntegrationsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const raw = searchParams.get('category');
  const active: Category = (raw !== null && (CATEGORIES as readonly string[]).includes(raw))
    ? (raw as Category)
    : 'All';

  function setActive(cat: Category) {
    const params = new URLSearchParams(searchParams.toString());
    if (cat === 'All') {
      params.delete('category');
    } else {
      params.set('category', cat);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const filtered =
    active === 'All' ? INTEGRATIONS : INTEGRATIONS.filter((i) => i.category === active);

  return (
    <main id="main-content" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-4">
          Connect your existing data sources
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          {SITE_CONFIG.name} integrates with your ERP, utilities, and productivity tools, so your
          emissions data stays current without manual entry.
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 justify-center mb-10">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActive(cat)}
            aria-pressed={active === cat}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-medium transition-colors border',
              active === cat
                ? 'bg-primary text-primary-foreground border-primary'
                : 'border-border text-muted-foreground hover:bg-accent hover:text-foreground'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Integration grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((integration) => (
          <div
            key={integration.name}
            className="flex items-start gap-4 rounded-xl border border-border bg-card p-5 hover:border-primary/40 transition-colors"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${integration.color} text-white font-bold text-sm`}
            >
              {integration.letter}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="font-semibold text-foreground text-sm">{integration.name}</p>
                {integration.connected && (
                  <Badge variant="secondary" className="text-xs shrink-0">Connected</Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed mb-2.5">
                {integration.description}
              </p>
              <button className="min-h-11 inline-flex items-center text-xs font-medium text-primary hover:underline py-2 -my-2">
                {integration.connected ? 'Manage →' : 'Connect →'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-16 text-center">
        <p className="text-muted-foreground mb-4 text-sm">
          Don&apos;t see your tool? We build custom connectors for Enterprise customers.
        </p>
        <Button asChild>
          <Link href="/contact/">Request an integration</Link>
        </Button>
      </div>
    </main>
  );
}

export default function IntegrationsPage() {
  return (
    <>
      <SiteHeader />
      <Suspense fallback={null}>
        <IntegrationsContent />
      </Suspense>
      <SiteFooter />
    </>
  );
}
