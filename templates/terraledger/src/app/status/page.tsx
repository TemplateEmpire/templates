/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */

import type { Metadata } from 'next';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { DemoNotice } from '@/components/ui/demo-notice';
export const metadata: Metadata = {
  alternates: { canonical: '/status/' },
  title: 'Status',
  description: 'System status. Real-time health of the platform, API, data pipeline, and integrations.',
};

// CUSTOMISE: Replace with real data before launch
const SERVICES = [
  { name: 'Web application', status: 'operational', uptime: '99.99%' },
  { name: 'REST API', status: 'operational', uptime: '99.98%' },
  { name: 'Data pipeline', status: 'operational', uptime: '99.95%' },
  { name: 'Report generation', status: 'operational', uptime: '99.97%' },
  { name: 'Emission factor service', status: 'operational', uptime: '99.99%' },
  { name: 'Integrations (ERP sync)', status: 'operational', uptime: '99.90%' },
  { name: 'Supplier portal', status: 'operational', uptime: '99.96%' },
  { name: 'Authentication (SSO)', status: 'operational', uptime: '99.99%' },
] as const;

// CUSTOMISE: Replace with your actual incident history before launch.
// The entries below are obviously-placeholder demo rows.
const INCIDENTS = [
  {
    date: 'February 18, 2026', title: 'Elevated API latency', status: 'Resolved',
    description: 'Between 14:05 and 15:30 UTC, REST API p95 latency rose to ~1.8s after database connection-pool saturation. We increased pool capacity and added autoscaling guardrails. No data was lost or exposed.',
  },
  {
    date: 'January 9, 2026', title: 'Delayed ERP sync runs', status: 'Resolved',
    description: 'Scheduled ERP integration syncs were delayed by up to 3 hours following an upstream provider rate-limit change. Syncs were re-queued and completed automatically; no customer data was affected.',
  },
  {
    date: 'December 14, 2025', title: 'Scheduled maintenance: database upgrade', status: 'Completed',
    description: 'Planned 30-minute maintenance window for a database engine upgrade. The platform was read-only from 02:00–02:30 UTC; report generation resumed immediately afterward.',
  },
] as const;

function StatusIcon({ status }: { status: string }) {
  if (status === 'operational') {
    return <CheckCircle2 className="h-4 w-4 text-[color:var(--positive-text)]" />;
  }
  return <AlertCircle className="h-4 w-4 text-[color:var(--scope-3)]" />;
}

export default function StatusPage() {
  const allOperational = SERVICES.every((s) => s.status === 'operational');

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
          {/* CUSTOMISE: DELETE this <DemoNotice> and wire to a real status provider before launch. */}
          <DemoNotice>
            Service names, uptime percentages, and incident history on this page
            are illustrative. Connect to your real status provider (Statuspage,
            Instatus, Better Uptime, self-hosted) before publishing.
          </DemoNotice>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-4">
            System status
          </h1>
          {allOperational ? (
            <div className="inline-flex items-center gap-2 rounded-full bg-[color:var(--positive)]/10 border border-[color:var(--positive)]/20 px-4 py-2">
              <CheckCircle2 className="h-4 w-4 text-[color:var(--positive-text)]" />
              <span className="text-sm font-medium text-[color:var(--positive-text)]">All systems operational</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full bg-[color:var(--scope-3)]/10 border border-[color:var(--scope-3)]/20 px-4 py-2">
              <AlertCircle className="h-4 w-4 text-[color:var(--scope-3)]" />
              <span className="text-sm font-medium text-[color:var(--scope-3)]">Partial service disruption</span>
            </div>
          )}
        </section>

        {/* Services */}
        <section
          className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8"
          style={{
            paddingTop: 'clamp(2rem, 4vh, 4rem)',
            paddingBottom: 'clamp(3rem, 6vh, 8rem)',
          }}
        >
          <Card>
            <CardContent className="p-0 divide-y divide-border">
              {SERVICES.map((service) => (
                <div key={service.name} className="flex items-center justify-between px-5 py-4">
                  <div className="flex items-center gap-3">
                    <StatusIcon status={service.status} />
                    <span className="text-sm font-medium text-foreground">{service.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground tabular-nums">{service.uptime}</span>
                    <Badge
                      variant="secondary"
                      className="text-xs capitalize"
                    >
                      {service.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        {/* Recent incidents */}
        {/* CUSTOMISE: These are example incidents. Replace with your actual incident history before launch. */}
        <section className="bg-surface-2" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl font-bold mb-8">Recent incidents</h2>
            <div className="space-y-6">
              {INCIDENTS.map((incident) => (
                <div key={incident.title} className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">{incident.date}</span>
                    <Badge variant="outline" className="text-xs">{incident.status}</Badge>
                  </div>
                  <h3 className="font-semibold text-foreground text-sm">{incident.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{incident.description}</p>
                  <div className="pt-4 border-b border-border" />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
