import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Database,
  FileClock,
  KeyRound,
  LockKeyhole,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';

import { Footer } from '@/components/landing/footer';
import { MarketingHeader } from '@/components/landing/marketing-header';
import { Button } from '@/components/ui/button';
import { IS_DEMO } from '@/lib/demo-mode';

const complianceBadges = [
  'compliance scaffold',
  'DSAR export',
  'GPC honoured server-side',
  '30-day deletion window',
  'Webhook verification',
  'Audit log table',
] as const;

const trustSignals = [
  {
    label: 'SOC 2 ready',
    detail: 'Control evidence pages are included. Certification is up to you.',
  },
  {
    label: 'ISO 27001 architecture',
    detail: 'Access, audit, and incident workflows map to ISMS operations.',
  },
  {
    label: 'GDPR wired',
    detail: 'Data export, erasure, consent, and audit logging ship together.',
  },
] as const;

const seedPasswordIsOverridden = Boolean(process.env.SEED_PASSWORD);

const seededCredentials = [
  ['Email', 'admin@example.com'],
  ['Password', seedPasswordIsOverridden ? 'Configured by SEED_PASSWORD' : 'Password123!!'],
] as const;

const defaultCredentials = [
  ['Email', 'admin@example.com'],
  ['Password', 'Set SEED_PASSWORD before seeding'],
] as const;

const demoCredentials = IS_DEMO ? seededCredentials : defaultCredentials;

const accessRows = [
  ['Owner', 'Full access', '2 active sessions'],
  ['Ops Admin', 'Users + audit', 'Invite required'],
  ['Reviewer', 'Read-only logs', 'Export disabled'],
  ['Suspended', 'Blocked', 'Force logout ready'],
] as const;

const auditEvents = [
  ['12:44', 'role.updated', 'ops-admin -> reviewer'],
  ['12:39', 'user.login_failed', 'rate limit observed'],
  ['12:31', 'data_export.requested', 'DSAR bundle queued'],
  ['12:20', 'account.deletion_requested', 'soft-delete window opened'],
] as const;

const validationChecks = [
  'RBAC change requires explicit admin role',
  'Anonymous consent route remains public',
  'Webhook signatures reject unsigned payloads',
  'Deletion sweep writes completion audit rows',
] as const;

const stackItems = [
  'Next.js 16 App Router',
  'PostgreSQL + Drizzle',
  'Zod API validation',
  'Vitest + Playwright',
  'Docker demo stack',
  'Deployment checklist',
] as const;

const operationalSignals = [
  { label: 'Users', value: '18 demo identities', Icon: Users },
  { label: 'Sessions', value: 'Force logout ready', Icon: Activity },
  { label: 'Exports', value: 'DSAR bundle route', Icon: FileClock },
  { label: 'Isolation', value: 'Single-tenant baseline', Icon: Database },
] as const;

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <MarketingHeader isLanding />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="relative overflow-hidden border-b border-border/60 px-6 py-10 sm:px-12 lg:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[image:var(--nexus-grid)] bg-[size:42px_42px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-[image:var(--nexus-hero-glow)]"
          />

          <div className="mx-auto max-w-7xl">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)] lg:items-end">
              <div>
                <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-accent/25 bg-accent/10 px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-accent">
                  <ShieldCheck className="size-3.5" />
                  Trust-first admin command centre
                </div>
                <h1 className="max-w-5xl text-balance text-4xl font-semibold tracking-normal text-foreground sm:text-5xl lg:text-7xl">
                  Govern access before it becomes operational risk.
                </h1>
              </div>

              <aside className="rounded-lg border border-border/70 bg-card/80 p-4 shadow-sm backdrop-blur">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Seeded access
                </p>
                <div className="mt-3 space-y-2">
                  {demoCredentials.map(([label, value]) => (
                    <div
                      key={label}
                      className="grid grid-cols-[72px_1fr] gap-3 rounded-md border border-border/70 bg-background/70 px-3 py-2 text-sm"
                    >
                      <span className="text-muted-foreground">{label}</span>
                      <code className="font-mono text-xs text-accent">{value}</code>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                  Runs after <code className="font-mono text-accent">pnpm db:seed:demo</code>;
                  set <code className="font-mono text-accent">SEED_PASSWORD</code> first.
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <Button asChild size="lg" className="text-base">
                    <Link href="/login">
                      Open secure demo
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="text-base">
                    <Link href="/api/docs">API docs</Link>
                  </Button>
                </div>
              </aside>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              {complianceBadges.map((badge) => (
                <span
                  key={badge}
                  className="rounded-md border border-border/70 bg-card/70 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur"
                >
                  {badge}
                </span>
              ))}
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {trustSignals.map((signal) => (
                <article
                  key={signal.label}
                  className="rounded-lg border border-border/70 bg-card/60 p-4"
                >
                  <p className="font-medium text-foreground">{signal.label}</p>
                  <p className="mt-2 text-sm leading-5 text-muted-foreground">{signal.detail}</p>
                </article>
              ))}
            </div>

            <div className="mt-8 grid gap-4 xl:grid-cols-[1.35fr_0.8fr_0.85fr]">
              <section className="rounded-lg border border-border/70 bg-card/75 p-5 shadow-sm backdrop-blur">
                <div className="flex items-center justify-between gap-4 border-b border-border/70 pb-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-accent">
                      RBAC state
                    </p>
                    <h2 className="mt-1 text-xl font-semibold">Access control plane</h2>
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
                    <KeyRound className="size-5" />
                  </div>
                </div>

                <div className="mt-5 overflow-hidden rounded-md border border-border/70">
                  <div className="grid grid-cols-[1fr_1fr_1.1fr] bg-muted px-4 py-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    <span>Role</span>
                    <span>Scope</span>
                    <span>Control</span>
                  </div>
                  {accessRows.map(([role, scope, control]) => (
                    <div
                      key={role}
                      className="grid grid-cols-[1fr_1fr_1.1fr] border-t border-border/70 px-4 py-3 text-sm"
                    >
                      <span className="font-medium">{role}</span>
                      <span className="text-muted-foreground">{scope}</span>
                      <span className="font-mono text-xs text-accent">{control}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-lg border border-border/70 bg-surface-dark p-5 text-sidebar-foreground shadow-sm">
                <p className="text-xs font-medium uppercase tracking-wider text-sidebar-foreground/60">
                  Audit stream
                </p>
                <div className="mt-5 space-y-4">
                  {auditEvents.map(([time, event, detail]) => (
                    <div key={`${time}-${event}`} className="grid grid-cols-[52px_1fr] gap-3">
                      <span className="font-mono text-xs text-sidebar-foreground/55">{time}</span>
                      <div>
                        <p className="font-mono text-xs text-accent">{event}</p>
                        <p className="mt-1 text-sm text-sidebar-foreground/75">{detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-lg border border-border/70 bg-card/75 p-5 shadow-sm backdrop-blur">
                <div className="flex items-center gap-3">
                  <LockKeyhole className="size-5 text-accent" />
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Pre-flight validation
                    </p>
                    <h2 className="text-lg font-semibold">Unsafe saves blocked</h2>
                  </div>
                </div>
                <div className="mt-5 space-y-3">
                  {validationChecks.map((check) => (
                    <div
                      key={check}
                      className="flex gap-3 rounded-md border border-border/70 bg-background/70 p-3"
                    >
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-secondary" />
                      <p className="text-sm leading-5">{check}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </section>

        <section id="features" className="border-b border-border/60 px-6 py-12 sm:px-12">
          <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-4">
            {operationalSignals.map(({ label, value, Icon }) => (
              <article key={label} className="rounded-lg border border-border/70 bg-card/60 p-5">
                <Icon className="mb-5 size-5 text-accent" />
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-2 font-semibold">{value}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="operations" className="px-6 py-14 sm:px-12">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-sm font-medium uppercase tracking-wider text-accent">
                Operations
              </p>
              <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
                Admin infrastructure that starts from a tested baseline.
              </h2>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                The template keeps identity, audit, compliance, and deployment scaffolding separate from admin-specific users, roles, operational tables, and system settings.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {stackItems.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-md border border-border/70 bg-card/50 px-4 py-3 text-sm"
                >
                  {item.includes('PostgreSQL') ? (
                    <Database className="size-4 text-accent" />
                  ) : item.includes('Zod') ? (
                    <Search className="size-4 text-accent" />
                  ) : item.includes('verifier') ? (
                    <AlertTriangle className="size-4 text-accent" />
                  ) : (
                    <ShieldCheck className="size-4 text-accent" />
                  )}
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
