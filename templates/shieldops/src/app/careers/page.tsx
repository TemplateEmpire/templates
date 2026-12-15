/* Server Component — was previously "use client" only because of
   `MotionDiv` imports. Entry animations are now CSS-first (see
   `.animate-fade-up` in globals.css) so the page renders entirely on
   the server and ships zero JS for these reveals. */

import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import {
  ArrowRight,
  Briefcase,
  BookOpen,

  Eye,
  Heart,
  MapPin,
  Rocket,
  Shield,
  ShieldCheck,
  Sparkles,
  GraduationCap,
  HeartPulse,
  Users,
  Palmtree,
} from "lucide-react";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

/* ── Data ─────────────────────────────────────────────────────────── */

const OPEN_ROLES = [
  {
    title: "Security Analyst",
    stack: "SIEM / Threat Analysis",
    location: "Remote, US/EU",
    department: "Security Operations",
  },
  {
    title: "Threat Intelligence Engineer",
    stack: "OSINT / Dark Web / ML Pipelines",
    location: "Remote, US",
    department: "Threat Research",
  },
  {
    title: "Detection Engineer",
    stack: "YARA / Sigma / Python",
    location: "Remote, US/EU",
    department: "Engineering",
  },
  {
    title: "SOC Manager",
    stack: "Incident Response / Team Leadership",
    location: "San Francisco, CA",
    department: "Security Operations",
  },
  {
    title: "DevSecOps Engineer",
    stack: "Kubernetes / Terraform / CI/CD",
    location: "Remote, US",
    department: "Engineering",
  },
  {
    title: "Sales Engineer",
    stack: "Technical Pre-Sales / SIEM / EDR",
    location: "New York, NY",
    department: "Sales",
  },
];

const VALUES = [
  {
    Icon: Shield,
    name: "Defend First",
    desc: "Every decision starts with one question: does this make our customers more secure? We protect organisations so they can focus on their mission.",
  },
  {
    Icon: Rocket,
    name: "Urgency Without Recklessness",
    desc: "Threats don't wait, and neither do we. We ship fast but never cut corners on security, testing, or compliance.",
  },
  {
    Icon: Eye,
    name: "Radical Transparency",
    desc: "Open incident reports, honest post-mortems, and clear communication. Trust is earned through transparency, not marketing.",
  },
  {
    Icon: Heart,
    name: "Own the Outcome",
    desc: "We don't hand off problems. Every team member has the autonomy and accountability to see their work through to measurable impact.",
  },
];

const BENEFITS = [
  { Icon: Sparkles, label: "Competitive salary + equity" },
  { Icon: MapPin, label: "Fully remote (US/EU)" },
  { Icon: HeartPulse, label: "Health, dental & vision insurance" },
  { Icon: Palmtree, label: "Unlimited PTO" },
  { Icon: GraduationCap, label: "$3,000/yr training & cert budget" },
  { Icon: Users, label: "Quarterly team retreats" },
];

/* ── Page ─────────────────────────────────────────────────────────── */

export default function CareersPage() {
  return (
    <>
      <SiteHeader />

      <main id="main-content">
        {/* ── Hero ──────────────────────────────────────────────────── */}
        <section className="border-b border-border py-20 text-center sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            {/* Entry animation: CSS-first .animate-fade-up. */}
            <div className="animate-fade-up">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full badge-low text-xs px-3 py-1 font-mono">
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                {OPEN_ROLES.length} open positions
              </span>
              <h1 className="mb-5 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
                Defend the World&apos;s Most{" "}
                <span className="text-primary">Critical Infrastructure</span>
              </h1>
              <p className="mx-auto max-w-xl text-lg text-muted-foreground leading-relaxed">
                We&apos;re building the security operations platform that every SOC team
                deserves. Join us and make enterprise security accessible to all.
              </p>
            </div>
          </div>
        </section>

        {/* ── Values ────────────────────────────────────────────────── */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="mb-3 text-2xl font-bold sm:text-3xl">Our values</h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                Four principles that guide how we build, ship, and protect.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {VALUES.map((v, i) => (
                /* Entry animation: CSS-first .animate-fade-up with stagger. */
                <div
                  key={v.name}
                  style={{ animationDelay: `${i * 80}ms` }}
                  className="animate-fade-up rounded-xl border border-border bg-surface-1 p-8"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-primary/30 bg-primary/10">
                    <v.Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  </div>
                  <h3 className="mb-2 text-lg font-bold">{v.name}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{v.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Open Positions ────────────────────────────────────────── */}
        <section className="border-t border-border bg-card py-16 sm:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            {/* Entry animation: CSS-first .animate-fade-up. */}
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-2xl font-bold sm:text-3xl">Open positions</h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                We&rsquo;re hiring across security operations, engineering, threat research,
                and go-to-market. All roles include equity and full benefits.
              </p>
            </div>

            <div className="space-y-3">
              {OPEN_ROLES.map((role, i) => (
                /* Entry animation: CSS-first .animate-fade-up with stagger. */
                <div
                  key={role.title}
                  style={{ animationDelay: `${i * 50}ms` }}
                  className="animate-fade-up"
                >
                  <Link
                    href="/contact/"
                    className="group flex items-center justify-between rounded-xl border border-border bg-surface-1 p-5 transition-colors hover:border-primary/40"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-foreground transition-colors group-hover:text-primary">
                        {role.title}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Briefcase className="h-3 w-3" aria-hidden="true" />
                          {role.department}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" aria-hidden="true" />
                          {role.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <BookOpen className="h-3 w-3" aria-hidden="true" />
                          {role.stack}
                        </span>
                      </div>
                    </div>
                    <span className="ml-4 text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                      Apply
                      <ArrowRight className="ml-1 inline h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Benefits ──────────────────────────────────────────────── */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="mb-3 text-2xl font-bold sm:text-3xl">Benefits &amp; perks</h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                We take care of our team so they can take care of the mission.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {BENEFITS.map((b, i) => (
                /* Entry animation: CSS-first .animate-fade-up with stagger. */
                <div
                  key={b.label}
                  style={{ animationDelay: `${i * 80}ms` }}
                  className="animate-fade-up flex items-center gap-4 rounded-xl border border-border bg-surface-1 p-5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
                    <b.Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-medium text-foreground">{b.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────────────────────── */}
        <section className="border-t border-border bg-card py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
            <ShieldCheck className="mx-auto mb-4 h-8 w-8 text-primary" aria-hidden="true" />
            <h2 className="mb-3 text-2xl font-bold sm:text-3xl">
              Don&rsquo;t see your role?
            </h2>
            <p className="mx-auto mb-8 max-w-lg text-muted-foreground">
              We&rsquo;re always looking for talented security professionals.
              Send us your resume and tell us how you&rsquo;d make an impact.
            </p>
            <Link
              href="/contact/"
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand-accent)] px-6 py-3 text-sm font-semibold text-[var(--brand-accent-foreground)] transition-colors hover:bg-[var(--brand-accent-hover)] hover:shadow-lg hover:shadow-[0_0_24px_var(--brand-glow)]"
            >
              Get in Touch
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
