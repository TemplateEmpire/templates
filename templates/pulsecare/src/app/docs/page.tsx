/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities with inline
   `animationDelay` stagger. */
import Link from "next/link";
import {
  Rocket,
  HeartPulse,
  CalendarCheck,
  Video,
  ShieldCheck,
  Plug,
  ArrowRight,
  BookOpen,
  FileText,
  Lock,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

/* ── Documentation cards ─────────────────────────────────────────── */

const DOC_CARDS = [
  {
    title: "Getting Started",
    description:
      "Quick setup, connect your EHR system, and onboard your first patient in under 10 minutes.",
    icon: Rocket,
    href: "/docs/",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    title: "Patient Portal",
    description:
      "Health metrics, patient timeline, lab results, and longitudinal care views for providers.",
    icon: HeartPulse,
    href: "/dashboard/health-metrics/",
    color: "text-[color:var(--vital-hr)]",
    bgColor: "bg-[color:var(--vital-hr)]/10",
  },
  {
    title: "Scheduling",
    description:
      "Appointment booking, calendar management, waitlist handling, and provider availability.",
    icon: CalendarCheck,
    href: "/dashboard/scheduling/",
    color: "text-[color:var(--vital-bp)]",
    bgColor: "bg-[color:var(--vital-bp)]/10",
  },
  {
    title: "Telehealth",
    description:
      "Video visits, pre-visit intake checks, post-visit summary generation, and care plans.",
    icon: Video,
    href: "/docs/",
    color: "text-[color:var(--vital-spo2)]",
    bgColor: "bg-[color:var(--vital-spo2)]/10",
  },
  {
    title: "Compliance & Privacy",
    description:
      "HIPAA safeguards, PHI masking, audit logs, SOC 2 Type II reporting, and BAA management.",
    icon: ShieldCheck,
    href: "/dashboard/phi-masking/",
    color: "text-[color:var(--status-normal)]",
    bgColor: "bg-[color:var(--status-normal)]/10",
  },
  {
    title: "API & Integrations",
    description:
      "HL7 FHIR R4 endpoints, EHR connectors, webhooks, and custom integrations.",
    icon: Plug,
    href: "/docs/",
    color: "text-[color:var(--vital-weight)]",
    bgColor: "bg-[color:var(--vital-weight)]/10",
  },
] as const;

/* ── Popular guides ──────────────────────────────────────────────── */

const POPULAR_GUIDES = [
  {
    title: "Setting up EHR Portal SSO",
    description:
      "Step-by-step guide to configuring SAML-based single sign-on with your EHR portal for seamless provider authentication.",
    icon: Lock,
    href: "/docs/",
  },
  {
    title: "HIPAA compliance checklist",
    description:
      "A comprehensive 24-point checklist covering technical safeguards, administrative controls, and physical security for PHI.",
    icon: FileText,
    href: "/dashboard/phi-masking/",
  },
  {
    title: "HL7 FHIR R4 quick start",
    description:
      `Connect ${SITE_CONFIG.name} to your EHR in 15 minutes using our pre-built FHIR R4 Patient, Observation, and Encounter resources.`,
    icon: BookOpen,
    href: "/docs/",
  },
] as const;

/* ── Page ─────────────────────────────────────────────────────────── */

export default function DocsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="py-16 text-center sm:py-24">
          <div className="mx-auto max-w-3xl px-4">
            <h1
              className="animate-fade-up mb-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
              style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
            >
              Documentation
            </h1>
            <p
              className="animate-fade-up text-lg text-muted-foreground"
              style={{ animationDelay: "100ms" }}
            >
              Everything you need to set up, customize, and integrate {SITE_CONFIG.name}
              into your clinical workflow.
            </p>
          </div>
        </section>

        {/* Documentation cards */}
        <section className="section-offscreen pb-16 sm:pb-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
            {DOC_CARDS.map((card, i) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="animate-fade-up"
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <Link
                    href={card.href}
                    className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:bg-muted/50 h-full"
                  >
                    <div
                      className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${card.bgColor}`}
                    >
                      <Icon className={`h-5 w-5 ${card.color}`} aria-hidden="true" />
                    </div>
                    <h3 className="mb-2 text-base font-semibold text-foreground">
                      {card.title}
                    </h3>
                    <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                      {card.description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                      Read docs
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* Popular guides */}
        <section className="section-offscreen bg-muted/50 py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-2 text-center text-2xl font-bold text-foreground">
              Popular Guides
            </h2>
            <p className="mb-10 text-center text-sm text-muted-foreground">
              The most-read guides by our provider community.
            </p>
            <div className="space-y-4">
              {POPULAR_GUIDES.map((guide, i) => {
                const Icon = guide.icon;
                return (
                  <div
                    key={guide.title}
                    className="animate-fade-up"
                    style={{ animationDelay: `${i * 70}ms` }}
                  >
                    <Link
                      href={guide.href}
                      className="group flex items-start gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:bg-muted/50"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-foreground mb-1">
                          {guide.title}
                        </h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {guide.description}
                        </p>
                      </div>
                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
            <h2 className="mb-3 text-2xl font-bold text-foreground">
              Need help?
            </h2>
            <p className="mb-8 text-muted-foreground">
              Our clinical engineering team is available for implementation
              support, custom integrations, and onboarding assistance.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/contact/"
                className="flex h-11 items-center justify-center rounded-lg bg-primary px-8 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Contact support
              </Link>
              <Link
                href="/dashboard/"
                className="flex h-11 items-center justify-center rounded-lg border border-border px-8 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                Explore dashboard
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
