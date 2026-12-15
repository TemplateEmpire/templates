/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities. */
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  CreditCard,
  Headset,
  MonitorSmartphone,
  PhoneOff,
  Stethoscope,
  TrendingUp,
  Users,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

/* ── Data ─────────────────────────────────────────────────────────── */

const BENEFITS = [
  {
    Icon: Clock,
    title: "Streamlined Workflows",
    desc: "Intake, appointment, documentation, and billing in one platform. No toggling between disconnected systems.",
  },
  {
    Icon: CalendarCheck,
    title: "38% Fewer No-Shows",
    desc: "Online scheduling with automated SMS and email reminders reduces missed appointments by 38% on average.",
  },
  {
    Icon: PhoneOff,
    title: "60% Fewer Inbound Calls",
    desc: "Patient portal handles appointment requests, prescription refills, and messaging, eliminating phone tag.",
  },
  {
    Icon: MonitorSmartphone,
    title: "Built-In Telehealth",
    desc: "No separate platform license needed. Save $200-400/mo per provider with integrated HD video visits.",
  },
  {
    Icon: CreditCard,
    title: "97%+ Clean Claim Rate",
    desc: "Revenue cycle management with automated eligibility checks, claim scrubbing, and denial tracking.",
  },
  {
    Icon: TrendingUp,
    title: "45 Min Saved Per Day",
    desc: "Medical assistants save an average of 45 minutes per day on administrative tasks through smart automation.",
  },
];

const STATS = [
  { value: "$149/mo", label: "Starting price (up to 5 providers)" },
  { value: "30 days", label: "Implementation timeline" },
  { value: "38%", label: "Reduction in no-shows" },
  { value: "97%+", label: "Clean claim rate" },
];

/* ── Page ─────────────────────────────────────────────────────────── */

export default function ClinicsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* ── Hero ──────────────────────────────────────────────────── */}
        <section className="border-b border-border py-20 text-center sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="animate-fade-up">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                For 1-50 provider practices
              </span>
              <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                Built for Independent Clinics
                <br />
                <span className="text-primary">&amp; Group Practices</span>
              </h1>
              <p className="mx-auto max-w-xl text-lg text-muted-foreground">
                From solo practitioners to 50-provider groups, {SITE_CONFIG.name} replaces the
                patchwork of disconnected tools with a single, intuitive platform that
                lets your team focus on patient care, not paperwork.
              </p>
            </div>
          </div>
        </section>

        {/* ── Stats ─────────────────────────────────────────────────── */}
        <section className="border-b border-border bg-card py-12">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              {STATS.map((stat, i) => (
                <div
                  key={stat.label}
                  className="animate-fade-up text-center"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="text-3xl font-bold text-primary sm:text-4xl">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Benefits Grid ─────────────────────────────────────────── */}
        <section className="section-offscreen py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Everything your clinic needs
              </h2>
              <p className="mx-auto max-w-xl text-muted-foreground">
                One platform to manage scheduling, documentation, billing, telehealth,
                and patient communication.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {BENEFITS.map((b, i) => (
                <div
                  key={b.title}
                  className="animate-fade-up rounded-2xl border border-border bg-card p-8"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <b.Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-foreground">{b.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Onboarding ────────────────────────────────────────────── */}
        <section className="section-offscreen bg-muted/50 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Live in 30 days
              </h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                Every Clinic plan includes a dedicated onboarding specialist who guides
                your team from data migration to go-live.
              </p>
            </div>

            <div
              className="animate-fade-up space-y-4"
              style={{ animationDelay: "100ms" }}
            >
              {[
                { step: "Week 1", label: "Discovery call, data migration plan, account setup" },
                { step: "Week 2", label: "EHR data import, staff accounts, workflow configuration" },
                { step: "Week 3", label: "Staff training (live sessions + self-paced library)" },
                { step: "Week 4", label: "Parallel run, final QA, go-live with on-call support" },
              ].map((item) => (
                <div
                  key={item.step}
                  className="flex items-start gap-4 rounded-xl border border-border bg-card p-5"
                >
                  <span className="flex h-10 w-20 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                    {item.step}
                  </span>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Testimonial ───────────────────────────────────────────── */}
        <section className="section-offscreen py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <blockquote className="animate-fade-up rounded-2xl border border-border bg-card p-8 sm:p-10">
              <p className="mb-6 text-lg italic leading-relaxed text-foreground">
                &ldquo;We replaced four separate systems with {SITE_CONFIG.name} and cut our
                administrative overhead by a third. Our front desk staff went from
                spending half their day on the phone to actually greeting patients.
                The 30-day onboarding was the smoothest software transition we&rsquo;ve
                ever done.&rdquo;
              </p>
              <footer className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 text-sm font-bold text-teal-700 dark:bg-teal-900/40 dark:text-teal-300"
                  aria-hidden="true"
                >
                  RL
                </div>
                <div>
                  <div className="font-semibold text-foreground">Rachel Liu (sample quote)</div>
                  <div className="text-sm text-muted-foreground">
                    Clinic Administrator, Bayside Family Medicine (12 providers)
                  </div>
                </div>
              </footer>
            </blockquote>
          </div>
        </section>

        {/* ── Pricing CTA ───────────────────────────────────────────── */}
        <section className="section-offscreen border-t border-border bg-muted/50 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
            <div className="animate-fade-up">
              <Users className="mx-auto mb-4 h-8 w-8 text-primary" aria-hidden="true" />
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Start with the Clinic tier
              </h2>
              <p className="mx-auto mb-8 max-w-lg text-muted-foreground">
                $149/mo for up to 5 providers. Add providers for $29/mo each.
                No long-term contracts: cancel anytime.
              </p>
              <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                <a
                  href="/contact/"
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Schedule a Demo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="/pricing/"
                  className="inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
                >
                  <Headset className="h-4 w-4" aria-hidden="true" />
                  View Pricing
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
