/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities. */
import Link from "next/link";
import {
  ArrowRight,
  Building,
  Cloud,
  Globe,
  HeadphonesIcon,
  KeyRound,
  Layers,
  Lock,
  Server,
  ShieldCheck,
  Users,
  Wrench,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

const CAPABILITIES = [
  {
    Icon: Server,
    title: "Dedicated Infrastructure",
    desc: "Single-tenant deployment on isolated AWS infrastructure. Your data never shares hardware with other customers. Choose your region: US, EU, or APAC.",
  },
  {
    Icon: Globe,
    title: "Multi-Region Deployment",
    desc: "Deploy across multiple AWS regions for data residency compliance. Active-active failover ensures high availability with low latency globally.",
  },
  {
    Icon: Lock,
    title: "Advanced Security Controls",
    desc: "Customer-managed encryption keys (BYOK), VPN/PrivateLink connectivity, IP allowlisting, and custom data retention policies beyond standard 7-year minimum.",
  },
  {
    Icon: KeyRound,
    title: "Enterprise SSO & Identity",
    desc: "SAML 2.0, OpenID Connect, and SCIM provisioning. Integrates with Okta, Azure AD, Google Workspace, OneLogin, and any SAML 2.0 identity provider. Enforce MFA policies per department.",
  },
  {
    Icon: Layers,
    title: "Custom Integrations",
    desc: "Dedicated integration engineering team builds custom connectors for proprietary EHR systems, billing platforms, and clinical research databases.",
  },
  {
    Icon: Users,
    title: "Unlimited Users & Providers",
    desc: "No per-seat licensing. Add providers, staff, and administrators without incremental cost. Volume pricing based on patient encounters, not headcount.",
  },
  {
    Icon: Cloud,
    title: "White-Label Option",
    desc: `Deploy ${SITE_CONFIG.name} under your health system's brand. Custom domain, logo, color scheme, and email templates. Your patients see your brand, not ours.`,
  },
  {
    Icon: Wrench,
    title: "Custom Workflow Engine",
    desc: "Build department-specific clinical workflows with our no-code workflow builder. Approval chains, escalation rules, and automated task assignment.",
  },
  {
    Icon: ShieldCheck,
    title: "Compliance & Audit Support",
    desc: "Dedicated compliance liaison assists with HIPAA, HITRUST, and SOC 2 audit prep, plus state-specific regulatory requirements. Pre-built audit report templates.",
  },
  {
    Icon: HeadphonesIcon,
    title: "Premium Support",
    desc: "Named account manager, 24/7 priority support with 30-minute SLA for critical issues, quarterly business reviews, and a dedicated Slack channel.",
  },
];

const PROCESS = [
  { step: "1", title: "Discovery Call", desc: "We learn about your organization, patient volume, EHR landscape, and compliance requirements." },
  { step: "2", title: "Solution Design", desc: "Our solution architects design a deployment plan tailored to your infrastructure and clinical workflows." },
  { step: "3", title: "Pilot Deployment", desc: "30-day pilot with a single department. Full functionality, real patient data, measurable outcomes." },
  { step: "4", title: "Enterprise Rollout", desc: "Phased rollout across departments with dedicated training, data migration, and go-live support." },
];

const STATS = [
  { value: "500+", label: "Provider organizations" },
  { value: "99.9%", label: "Uptime SLA" },
  { value: "<30min", label: "Critical support response" },
  { value: "60 days", label: "Average deployment time" },
];

export default function EnterprisePage() {
  return (
    <div className="bg-background">
      <SiteHeader />
      <main id="main-content" className="pt-16">
        {/* Hero */}
        <section className="py-24 sm:py-32">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <div className="animate-fade-up">
              <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-primary">
                Enterprise
              </p>
              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl font-display">
                Healthcare infrastructure at scale
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
                Dedicated infrastructure, custom integrations, and white-glove support
                for health systems managing thousands of providers and millions of patients.
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/contact/"
                  className="inline-flex h-12 items-center gap-2 rounded-[var(--radius)] bg-primary px-8 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity group"
                >
                  Contact sales
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/security/"
                  className="inline-flex h-12 items-center rounded-[var(--radius)] border border-border px-8 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                >
                  Security overview
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="border-y border-border bg-card/30 py-12">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
              {STATS.map((stat, i) => (
                <div
                  key={stat.label}
                  className="animate-fade-up text-center"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="text-2xl font-bold text-foreground sm:text-3xl">{stat.value}</div>
                  <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section className="section-offscreen py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mx-auto max-w-2xl text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight text-foreground font-display">
                Everything in Hospital, plus
              </h2>
              <p className="mt-4 text-muted-foreground">
                Enterprise-exclusive capabilities for organizations that need dedicated
                infrastructure, custom integrations, and compliance support.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
              {CAPABILITIES.map((cap, i) => {
                const Icon = cap.Icon;
                return (
                  <div
                    key={cap.title}
                    className="animate-fade-up rounded-xl border border-border bg-card p-6"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">{cap.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{cap.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Implementation process */}
        <section className="section-offscreen py-24 bg-card/40">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight text-foreground font-display">
                From first call to go-live
              </h2>
              <p className="mt-4 text-muted-foreground">
                A structured implementation process designed for complex health system environments.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {PROCESS.map((p, i) => (
                <div
                  key={p.step}
                  className="animate-fade-up flex gap-4 rounded-xl border border-border bg-card p-6"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-background text-sm font-bold text-primary">
                    {p.step}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{p.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section-offscreen py-24">
          <div className="mx-auto max-w-2xl px-4 text-center sm:px-6 lg:px-8">
            <div className="animate-fade-up">
              <Building className="mx-auto h-10 w-10 text-primary mb-4" />
              <h2 className="text-3xl font-bold tracking-tight text-foreground font-display">
                Ready to evaluate {SITE_CONFIG.name} for your health system?
              </h2>
              <p className="mt-4 text-muted-foreground">
                Schedule a 30-minute call with our enterprise team. We&apos;ll discuss your
                requirements, walk through a live demo, and outline a deployment plan.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/contact/"
                  className="inline-flex h-12 items-center gap-2 rounded-[var(--radius)] bg-primary px-8 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity group"
                >
                  Schedule a call
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/solutions/hospitals/"
                  className="inline-flex h-12 items-center rounded-[var(--radius)] border border-border px-8 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                >
                  See Hospital plan
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
