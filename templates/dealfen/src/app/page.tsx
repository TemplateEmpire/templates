import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CircleDollarSign,
  GitFork,
  Handshake,
  LineChart,
  Target,
  TrendingUp,
} from 'lucide-react';

import { Footer } from '@/components/landing/footer';
import { MarketingHeader } from '@/components/landing/marketing-header';
import { SmoothScroll } from '@/components/layout/smooth-scroll';

const pipeline = [
  { stage: 'Qualified', value: '$84k', width: 'w-full' },
  { stage: 'Proposal', value: '$52k', width: 'w-3/4' },
  { stage: 'Negotiation', value: '$31k', width: 'w-1/2' },
  { stage: 'Commit', value: '$18k', width: 'w-1/3' },
];

const accounts = ['Acme Ops', 'Northstar', 'Riverbank', 'Helio Labs'];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SmoothScroll />
      <MarketingHeader isLanding />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="border-b border-border">
          <div className="mx-auto grid max-w-7xl gap-4 px-6 py-12 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-12 lg:px-8 lg:py-16">
            <div className="rounded-lg border border-border bg-card p-6 lg:col-span-7">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-muted-foreground">
                <Target className="h-4 w-4 text-primary" />
                CRM for small sales teams
              </div>
              <h1 className="mt-6 max-w-4xl text-5xl font-semibold leading-[0.95] tracking-normal text-foreground md:text-7xl">
                See every deal, and what it needs next.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
                Dealfen puts your deals, contacts and follow-ups on one board, so the team knows who to call today and what is likely to close this month.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
              <div className="rounded-lg border border-border bg-primary p-5 text-primary-foreground">
                <TrendingUp className="mb-6 h-6 w-6" />
                <div className="text-4xl font-semibold">5</div>
                <p className="mt-2 text-sm opacity-90">stages from first call to closed, or name your own.</p>
              </div>
              <div className="rounded-lg border border-border bg-card p-5">
                <CircleDollarSign className="mb-6 h-6 w-6 text-primary" />
                <div className="text-3xl font-semibold text-foreground">$185k</div>
                <p className="mt-2 text-sm text-muted-foreground">weighted forecast, worked out for you.</p>
              </div>
              <div className="rounded-lg border border-border bg-card p-5">
                <Handshake className="mb-6 h-6 w-6 text-primary" />
                <div className="text-3xl font-semibold text-foreground">14</div>
                <p className="mt-2 text-sm text-muted-foreground">follow-ups due this week.</p>
              </div>
            </div>

            <div className="grid gap-4 lg:col-span-12 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase text-muted-foreground">Pipeline</p>
                    <h2 className="text-2xl font-semibold text-foreground">New business this quarter</h2>
                  </div>
                  <LineChart className="h-6 w-6 text-primary" />
                </div>
                <div className="space-y-4">
                  {pipeline.map((stage) => (
                    <div key={stage.stage}>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="font-semibold text-foreground">{stage.stage}</span>
                        <span className="text-muted-foreground">{stage.value}</span>
                      </div>
                      <div className="h-3 rounded-full bg-muted">
                        <div className={`${stage.width} h-3 rounded-full bg-primary`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-[0.9fr_1.1fr]">
                <div className="rounded-lg border border-border bg-primary p-5 text-primary-foreground">
                  <GitFork className="mb-10 h-6 w-6" />
                  <div className="text-4xl font-semibold">Map</div>
                  <p className="mt-2 text-sm opacity-90">See who knows whom at every account.</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-primary" />
                    <span className="text-sm font-semibold text-foreground">Accounts</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {accounts.map((account) => (
                      <div key={account} className="rounded-md border border-border bg-background p-3 text-sm font-medium text-foreground">
                        {account}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-card p-5">
                <p className="text-sm font-semibold text-foreground">Quick updates</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Change a stage, add a note or set the next step without leaving the board.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-12">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm"
              >
                Sign in
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-md border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground"
              >
                Open the board
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
