/* DEMO_CONTENT */
/* Replace before shipping publicly. See CUSTOMIZATION.md section 6. */
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { HeroHeadline } from '@/components/landing/hero-headline';
import { LogoTicker } from '@/components/landing/logo-ticker';

const badges = [
  { icon: '\u2713', text: '6 auth methods' },
  { icon: '\u2713', text: 'Stripe billing' },
  { icon: '\u2713', text: 'Analytics dashboard' },
  { icon: '\u2713', text: 'Dark mode' },
];

const metrics = [
  ['Revenue', '$12.4k'],
  ['API usage', '8.7k'],
  ['Webhook health', '100%'],
];

const auditEvents = ['checkout.session.completed', 'api_key.created', 'user.email_verified'];

export function Hero() {

  return (
    <section className="relative flex min-h-[calc(100dvh-73px)] flex-col px-6 pt-8 sm:px-12 sm:pt-12">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
        <div>
          <div className="animate-fade-in-up [--delay:0s] mb-4 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
            <span className="inline-block size-1.5 rounded-full bg-accent" />
            Production-ready SaaS template
          </div>

          <HeroHeadline>
            Auth, billing, dashboard. Already built.
          </HeroHeadline>

          <p className="animate-fade-in-up [--delay:0.15s] mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Skip the first 40 hours. This template ships with 6 auth methods, Stripe subscriptions, analytics, API keys, audit logging, and a working seeded dashboard.
          </p>

          <div className="animate-fade-in-up [--delay:0.25s] mt-6 flex flex-wrap gap-3">
            {badges.map((b) => (
              <span
                key={b.text}
                className="inline-flex items-center gap-1.5 rounded-md border border-border/50 bg-muted/30 px-2.5 py-1 text-xs text-muted-foreground"
              >
                <span className="text-accent">{b.icon}</span>
                {b.text}
              </span>
            ))}
          </div>

          <div className="animate-fade-in-up [--delay:0.35s] mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="glow" size="lg" className="text-base">
              <Link href="/register">Start Building</Link>
            </Button>
          </div>

          <p className="animate-fade-in-up [--delay:0.45s] mt-6 text-xs text-muted-foreground/60">
            Guided demo setup · Seeded PostgreSQL · Full setup guide{' '}
            <Link href="/docs" className="underline underline-offset-4 hover:text-foreground">
              View docs
            </Link>
          </p>
        </div>

        <div className="animate-fade-in-right [--delay:0.2s] grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm sm:col-span-2">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Live overview
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">
                  Seeded dashboard, live flows.
                </h2>
              </div>
              <span className="rounded-full bg-secondary/10 px-3 py-1 text-xs font-medium text-secondary">
                Ready
              </span>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {metrics.map(([label, value]) => (
                <div key={label} className="rounded-lg border border-border/60 bg-muted/30 p-3">
                  <p className="font-display text-xl font-semibold text-foreground">{value}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Auth + billing
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              OAuth, magic links, Stripe Checkout, customer portal, and signed webhook handling are
              wired before you write a line of code.
            </p>
          </div>

          <div className="rounded-xl border border-sidebar-border bg-sidebar p-5 text-sidebar-foreground shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/70">
              Audit trail
            </p>
            <div className="mt-3 space-y-2 font-mono text-xs">
              {auditEvents.map((event) => (
                <div key={event} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-accent" />
                  <span className="text-sidebar-foreground/85">{event}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Slim spacer paddings keep ticker + scroll cue inside the fold on
          768px-tall laptops; mt-auto absorbs the slack on taller screens. */}
      <div className="animate-fade-in [--delay:0.6s] mt-auto pt-6">
        <LogoTicker />
      </div>

      <div className="animate-fade-in [--delay:1.2s] flex justify-center pb-3 pt-2 motion-reduce:hidden">
        <div className="flex flex-col items-center gap-1 text-muted-foreground/40">
          <span className="text-[10px] uppercase tracking-widest">Scroll</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-bounce"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>
    </section>
  );
}
