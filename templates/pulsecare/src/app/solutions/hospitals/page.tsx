/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities. */
import {
  ArrowRight,
  Building2,
  Clock,
  Database,
  HeadphonesIcon,
  KeyRound,
  LayoutDashboard,
  LineChart,
  MapPin,
  Quote,
  ShieldCheck,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

/* ── Data ─────────────────────────────────────────────────────────── */

const CAPABILITIES = [
  {
    Icon: Database,
    title: "EHR Integration",
    desc: "Native HL7 FHIR R4 connectors for leading EHR platforms. Bi-directional data sync keeps clinical records consistent across systems.",
  },
  {
    Icon: KeyRound,
    title: "Department-Level Access Controls",
    desc: "ED, surgery, primary care, and every department gets custom workflows and role-based permissions tailored to their clinical needs.",
  },
  {
    Icon: MapPin,
    title: "Multi-Location Scheduling",
    desc: "Patients see real-time availability across all facilities. Centralized scheduling reduces booking friction and fills open slots faster.",
  },
  {
    Icon: ShieldCheck,
    title: "Enterprise SSO (SAML 2.0)",
    desc: "Integrates with Okta, Azure AD, Google Workspace, OneLogin, or any SAML 2.0 identity provider. Single sign-on for every staff member across every department.",
  },
  {
    Icon: LineChart,
    title: "Advanced Analytics",
    desc: "Department utilization, provider productivity, patient flow metrics, and custom reporting dashboards for clinical and operational leadership.",
  },
  {
    Icon: LayoutDashboard,
    title: "HITRUST control coverage",
    desc: "Continuous evidence collection mapped to HITRUST CSF, aligned to the compliance requirements of hospital systems and health plans.",
  },
];

const SUPPORT_FEATURES = [
  {
    Icon: HeadphonesIcon,
    title: "24/7 Clinical Support",
    desc: "Dedicated support team with a 30-minute SLA for critical issues. Your team is never left waiting when patient care is on the line.",
  },
  {
    Icon: Clock,
    title: "60-90 Day Implementation",
    desc: "Custom implementation timeline with a dedicated solution architect who understands your departments, workflows, and integration requirements.",
  },
  {
    Icon: Building2,
    title: "Volume Pricing",
    desc: "Competitive per-provider pricing for organizations with 50+ providers. Contact our enterprise team for a custom quote.",
  },
];

/* ── Page ─────────────────────────────────────────────────────────── */

export default function HospitalsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* ── Hero ──────────────────────────────────────────────────── */}
        <section className="border-b border-border py-20 text-center sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="animate-fade-up">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                50-500+ providers
              </span>
              <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                Enterprise-Grade for
                <br />
                <span className="text-primary">Health Systems</span>
              </h1>
              <p className="mx-auto max-w-xl text-lg text-muted-foreground">
                Multi-department hospitals and health systems need more than a scaled-up
                clinic tool. {SITE_CONFIG.name} Enterprise delivers native EHR integration,
                department-level controls, and the compliance posture your organization requires.
              </p>
            </div>
          </div>
        </section>

        {/* ── Integration Badges ────────────────────────────────────── */}
        <section className="border-b border-border bg-card py-12">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-6 text-center">
              <p className="text-sm font-medium text-muted-foreground">
                Native integrations with leading EHR platforms
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6">
              {["EHR Connect", "HealthLink", "CareSync", "HL7 FHIR R4"].map((name, i) => (
                <div
                  key={name}
                  className="animate-fade-up rounded-lg border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  {name}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Capabilities Grid ─────────────────────────────────────── */}
        <section className="section-offscreen py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Built for hospital-scale complexity
              </h2>
              <p className="mx-auto max-w-xl text-muted-foreground">
                Every feature is designed for multi-department, multi-location
                health systems, not retrofitted from a smaller product.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {CAPABILITIES.map((c, i) => (
                <div
                  key={c.title}
                  className="animate-fade-up rounded-2xl border border-border bg-card p-8"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <c.Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-foreground">{c.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Support & Implementation ──────────────────────────────── */}
        <section className="section-offscreen bg-muted/50 py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                White-glove support &amp; implementation
              </h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                Your dedicated solution architect manages every phase of deployment,
                from discovery through go-live and beyond.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              {SUPPORT_FEATURES.map((s, i) => (
                <div
                  key={s.title}
                  className="animate-fade-up rounded-2xl border border-border bg-card p-8"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <s.Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-foreground">{s.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Testimonial ────────────────────────────────────────────── */}
        <section className="section-offscreen border-t border-border py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up text-center">
              <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Quote className="h-6 w-6 text-primary" aria-hidden="true" />
              </div>
              <blockquote className="text-lg font-medium leading-relaxed text-foreground sm:text-xl">
                &ldquo;{SITE_CONFIG.name} integrated with our EHR environment in under 60 days. The department-level access controls meant we could roll out to cardiology first, then expand hospital-wide without disrupting existing workflows.&rdquo;
              </blockquote>
              <p className="mt-4 text-sm text-muted-foreground">
                VP of Digital Health, Regional Medical Center (sample quote)
              </p>
            </div>
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────────────────────── */}
        <section className="section-offscreen border-t border-border py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
            <div className="animate-fade-up">
              <Building2 className="mx-auto mb-4 h-8 w-8 text-primary" aria-hidden="true" />
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Ready for enterprise?
              </h2>
              <p className="mx-auto mb-8 max-w-lg text-muted-foreground">
                Schedule a call with our enterprise team to discuss your health
                system&rsquo;s requirements, integration needs, and volume pricing.
              </p>
              <a
                href="/contact/"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Talk to Enterprise Sales
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
