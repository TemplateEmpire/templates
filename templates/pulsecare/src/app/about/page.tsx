/* Server Component — was "use client" only to host motion-driven entry
   animations. All whileInView motion has been converted to CSS
   `animate-fade-up` utilities (see globals.css); the per-card stagger is
   driven by an inline `animationDelay`. */
import {
  Award,
  Heart,
  Microscope,
  ShieldCheck,
  Stethoscope,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

/* ── Data ─────────────────────────────────────────────────────────── */

const BOARD_MEMBERS = [
  {
    initials: "PN",
    name: "Dr. Priya Nair, MD",
    role: "Chief Medical Advisor",
    credential: "Former VP Digital Health, academic medical centre",
    color: "bg-primary/10 text-primary dark:bg-primary/40 dark:text-primary",
    bio: `Dr. Nair spent 12 years leading digital health transformation at an academic medical centre before joining ${SITE_CONFIG.name}'s board. Her work pioneered the clinical validation frameworks now used across our platform.`,
  },
  {
    initials: "MT",
    name: "Dr. Michael Torres, MD, MBA",
    role: "Clinical Operations Advisor",
    credential: "20+ years Emergency Medicine",
    color: "bg-primary/10 text-primary dark:bg-primary/40 dark:text-primary",
    bio: "With two decades in emergency medicine and healthcare administration, Dr. Torres brings ground-level clinical insight to every product decision. He chairs our clinical workflow safety committee.",
  },
  {
    initials: "YT",
    name: "Dr. Yuki Tanaka, PhD",
    role: "Health Informatics Advisor",
    credential: "Health standards working group contributor",
    color: "bg-primary/10 text-primary dark:bg-primary/40 dark:text-primary",
    bio: `Dr. Tanaka is a core contributor to health data interoperability specifications and serves on multiple standards bodies. Her expertise ensures ${SITE_CONFIG.name} stays at the cutting edge of health data exchange.`,
  },
  {
    initials: "AO",
    name: "Dr. Amara Osei, MD",
    role: "Patient Safety Advisor",
    credential: "Former federal health agency quality improvement lead",
    color: "bg-accent/70 text-accent-foreground dark:bg-accent/40 dark:text-accent-foreground",
    bio: `Dr. Osei led national quality improvement initiatives at a federal health agency before advising ${SITE_CONFIG.name}. Her rigorous approach to patient safety metrics has shaped our outcomes tracking and adverse event reporting systems.`,
  },
];

const CERTIFICATIONS_BASE = [
  SITE_CONFIG.compliance.hipaaEnabled
    ? {
        Icon: ShieldCheck,
        name: "HIPAA",
        sub: "Full compliance with Privacy & Security Rules",
        color: "text-primary",
        bg: "bg-primary/10 dark:bg-primary/20",
      }
    : null,
  SITE_CONFIG.compliance.soc2Enabled
    ? {
        Icon: Award,
        name: "SOC 2 Type II",
        sub: "Independently audited security controls",
        color: "text-primary",
        bg: "bg-primary/10 dark:bg-primary/20",
      }
    : null,
  {
    Icon: Microscope,
    name: "HITRUST (in progress)",
    sub: "Common Security Framework certification",
    color: "text-primary",
    bg: "bg-primary/10 dark:bg-primary/20",
  },
  {
    Icon: TrendingUp,
    name: "HL7 FHIR R4",
    sub: "Native interoperability standard support",
    color: "text-primary",
    bg: "bg-primary/10 dark:bg-primary/20",
  },
];

const CERTIFICATIONS = CERTIFICATIONS_BASE.filter(Boolean) as Exclude<typeof CERTIFICATIONS_BASE[number], null>[];

const STATS = [
  { value: "2,400+", label: "Care teams" },
  { value: "1.2M", label: "Patients served" },
  { value: "99.9%", label: "Uptime SLA" },
  { value: "4.8/5", label: "Satisfaction score" },
];

const VALUES = [
  {
    Icon: Heart,
    name: "Patient First",
    desc: "Every product decision starts with a single question: does this improve the patient experience? Technology serves people, not the other way around.",
  },
  {
    Icon: Stethoscope,
    name: "Clinical Precision",
    desc: "Healthcare doesn't tolerate ambiguity. We build with the same rigor required of the clinicians we serve, thorough, evidence-based, and relentlessly tested.",
  },
  {
    Icon: Target,
    name: "Trust by Design",
    desc: "Privacy and security are architectural principles, not features. HIPAA compliance, end-to-end encryption, and transparent data practices are baked in from day one.",
  },
];

/* ── Page ─────────────────────────────────────────────────────────── */

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* ── Hero ──────────────────────────────────────────────────── */}
        <section className="border-b border-border py-20 text-center sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="animate-fade-up">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                Founded by clinicians
              </span>
              <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                Built by clinicians,
                <br />
                <span className="text-primary">for clinicians</span>
              </h1>
              <p className="mx-auto max-w-xl text-lg text-muted-foreground">
                {SITE_CONFIG.name} was born from a simple observation: the tools clinicians were
                forced to use looked nothing like what they needed. We set out to build
                the clinical portal that care teams actually want to use, and that
                patients actually trust.
              </p>
            </div>
          </div>
        </section>

        {/* ── Stats ─────────────────────────────────────────────────── */}
        {/* DEMO_CONTENT: Replace with actual statistics before deployment. */}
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

        {/* ── Medical Advisory Board ────────────────────────────────── */}
        <section className="section-offscreen py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Medical Advisory Board
              </h2>
              <p className="mx-auto max-w-xl text-muted-foreground">
                Our platform is guided by clinicians who have spent careers at the
                intersection of medicine, technology, and patient safety.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {BOARD_MEMBERS.map((member, i) => (
                <div
                  key={member.name}
                  className="animate-fade-up rounded-2xl border border-border bg-card p-6"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div
                    className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold ${member.color}`}
                    aria-hidden="true"
                  >
                    {member.initials}
                  </div>
                  <h3 className="font-semibold text-foreground">{member.name}</h3>
                  <p className="mt-0.5 text-sm font-medium text-primary">{member.role}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{member.credential}</p>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    {member.bio}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Certifications ────────────────────────────────────────── */}
        <section className="section-offscreen bg-muted/50 py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Certifications &amp; Standards
              </h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                We hold ourselves to the highest compliance standards in healthcare.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CERTIFICATIONS.map((cert, i) => (
                <div
                  key={cert.name}
                  className="animate-fade-up flex flex-col items-center rounded-xl border border-border bg-card p-6 text-center"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div
                    className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${cert.bg}`}
                  >
                    <cert.Icon className={`h-6 w-6 ${cert.color}`} aria-hidden="true" />
                  </div>
                  <div className="font-semibold text-foreground">{cert.name}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{cert.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Company values ────────────────────────────────────────── */}
        <section className="section-offscreen py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">Our values</h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                Three principles that guide every decision we make.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              {VALUES.map((v, i) => (
                <div
                  key={v.name}
                  className="animate-fade-up rounded-2xl border border-border bg-card p-8"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <v.Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-foreground">{v.name}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{v.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
