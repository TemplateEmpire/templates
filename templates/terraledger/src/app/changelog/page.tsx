/* DEMO_CONTENT — This page ships an illustrative product release history.
   Replace the version entries with your real changelog before publishing, or
   wire this route to your release automation. */

import type { Metadata } from 'next';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { Badge } from '@/components/ui/badge';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  alternates: { canonical: '/changelog/' },
  title: 'Changelog',
  description:
    `See what is new in ${SITE_CONFIG.name}. Feature releases, improvements, and bug fixes.`,
};

// CUSTOMISE: This array is the data source for the rendered changelog page.
// It is NOT auto-populated from CHANGELOG.md — edit both when publishing new releases,
// or wire this page to parse CHANGELOG.md at build time.
const RELEASES = [
  {
    version: '2.4.0',
    date: 'April 2026',
    tag: 'Latest',
    changes: [
      { type: 'feature', text: 'ISSB / IFRS S2 report template: generate disclosures aligned to the new global baseline.' },
      { type: 'feature', text: 'Supplier engagement portal v2: mobile-friendly forms, multi-language support, response tracking.' },
      { type: 'improvement', text: 'Energy Sankey diagram now supports custom colour palettes and PDF export.' },
      { type: 'fix', text: 'Fixed Scope 3 Category 6 (business travel) double-counting when round-trip flights crossed reporting periods.' },
    ],
  },
  {
    version: '2.3.0',
    date: 'March 2026',
    tag: null,
    changes: [
      { type: 'feature', text: 'Direct air capture (DAC) project type added to carbon credit portfolio.' },
      { type: 'feature', text: 'Bulk emission factor override: apply custom factors to entire categories at once.' },
      { type: 'improvement', text: 'Dashboard load time reduced by 40% with server-side aggregation.' },
      { type: 'improvement', text: 'Improved CSV import error messages with row-level validation feedback.' },
      { type: 'fix', text: 'Corrected DEFRA 2025 electricity emission factor for UK grid (location-based).' },
    ],
  },
  {
    version: '2.2.0',
    date: 'February 2026',
    tag: null,
    changes: [
      { type: 'feature', text: 'SEC Climate Disclosure report template (preview) for US-listed companies.' },
      { type: 'feature', text: 'IoT sensor integration: stream real-time energy data from on-site meters.' },
      { type: 'improvement', text: 'Audit trail now includes methodology version and factor source URL.' },
      { type: 'fix', text: 'Fixed timezone handling in reporting period boundaries for APAC customers.' },
    ],
  },
  {
    version: '2.1.0',
    date: 'January 2026',
    tag: null,
    changes: [
      { type: 'feature', text: 'Multi-entity consolidation: roll up subsidiaries into a single corporate report.' },
      { type: 'feature', text: 'SAML SSO and SCIM provisioning for enterprise customers.' },
      { type: 'improvement', text: 'Emission factor library expanded to 400+ factors with ecoinvent 3.10 integration.' },
      { type: 'fix', text: 'Fixed PDF report generation timeout for organisations with 500+ suppliers.' },
    ],
  },
  {
    version: '2.0.0',
    date: 'December 2025',
    tag: null,
    changes: [
      { type: 'feature', text: 'Platform 2.0: complete platform redesign with new dashboard, data pipeline, and reporting engine.' },
      { type: 'feature', text: 'CSRD-aligned ESRS data point mapping with double materiality assessment.' },
      { type: 'feature', text: 'Carbon credit portfolio management with third-party registry verification of offset holdings.' },
      { type: 'improvement', text: 'New design system with dark mode, responsive tables, and accessibility improvements.' },
    ],
  },
] as const;

function ChangeTypeBadge({ type }: { type: string }) {
  const FALLBACK = { label: 'Update', className: 'bg-muted text-muted-foreground border-border' } as const;
  const variants = {
    feature: { label: 'New', className: 'bg-[color:var(--scope-1)]/10 text-[color:var(--scope-1)] border-[color:var(--scope-1)]/20' },
    improvement: { label: 'Improved', className: 'bg-[color:var(--scope-2)]/10 text-[color:var(--scope-2)] border-[color:var(--scope-2)]/20' },
    fix: { label: 'Fixed', className: 'bg-[color:var(--scope-3)]/10 text-[color:var(--scope-3)] border-[color:var(--scope-3)]/20' },
  } as Record<string, { label: string; className: string }>;
  const v = variants[type] ?? FALLBACK;
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${v.className}`}>
      {v.label}
    </span>
  );
}

export default function ChangelogPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        {/* Hero */}
        <section
          className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center"
          style={{
            paddingTop: 'clamp(3rem, 6vh, 8rem)',
            paddingBottom: 'clamp(2rem, 4vh, 4rem)',
          }}
        >
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-4">
            Changelog
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            New features, improvements, and fixes shipped to {SITE_CONFIG.name}.
          </p>
        </section>

        {/* Releases */}
        <section
          className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8"
          style={{ paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}
        >
          <div className="space-y-12">
            {RELEASES.map((release) => (
              <article key={release.version} className="relative">
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="text-xl font-bold text-foreground">v{release.version}</h2>
                  <span className="text-sm text-muted-foreground">{release.date}</span>
                  {release.tag && <Badge variant="default">{release.tag}</Badge>}
                </div>
                <ul className="space-y-3">
                  {release.changes.map((change, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <ChangeTypeBadge type={change.type} />
                      <span className="text-sm text-muted-foreground leading-relaxed">{change.text}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 border-b border-border" />
              </article>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
