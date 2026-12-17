/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities. */
import Link from "next/link";
import {
  EyeOff,
  ShieldCheck,
  ScrollText,
  Lock,
  Award,
  FileCheck,
  Timer,
  Globe,
  Search,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

/* -- Data ----------------------------------------------------------------- */

const FEATURES = [
  {
    Icon: EyeOff,
    title: "PHI Masking",
    desc: "All Protected Health Information is blurred by default. Click-to-reveal with a 3-second auto-hide ensures sensitive data is never left exposed on screen.",
  },
  {
    Icon: ShieldCheck,
    title: "Role-Based Access Control",
    desc: "Granular RBAC with per-provider, per-staff, and per-admin permissions. Define exactly who sees what, down to individual data fields.",
  },
  {
    Icon: ScrollText,
    title: "Complete Audit Trail",
    desc: "Every data access, view, and export is logged with a timestamp, user identity, IP address, and action type. Audit reports generate in seconds.",
  },
  {
    Icon: Lock,
    title: "AES-256 & TLS 1.3 Encryption",
    desc: "Data is encrypted at rest with AES-256 and in transit with TLS 1.3. Keys are rotated automatically and managed via a FIPS 140-2 compliant KMS.",
  },
  ...(SITE_CONFIG.compliance.soc2Enabled ? [{
    Icon: Award,
    title: "SOC 2 Type II & HITRUST CSF",
    desc: "SOC 2 Type II certified with HITRUST CSF validation. Independent auditors verify our security controls, not just our policies.",
  }] : []),
  ...(SITE_CONFIG.compliance.hipaaEnabled ? [{
    Icon: FileCheck,
    title: "HIPAA BAA Included",
    desc: "A signed HIPAA Business Associate Agreement is included with every plan. No enterprise upsell, no special request needed.",
  }] : []),
  {
    Icon: Timer,
    title: "Automatic Session Timeout",
    desc: "Configurable inactivity timeout from 5 to 30 minutes. Sessions expire automatically, preventing unauthorized access on shared workstations.",
  },
  {
    Icon: Globe,
    title: "IP Allowlisting & Geo-Restriction",
    desc: "Restrict access to specific IP ranges or geographic regions. Ideal for practices operating in sensitive environments or regulated jurisdictions.",
  },
  {
    Icon: Search,
    title: "Annual Penetration Testing",
    desc: "Independent third-party security firms conduct annual penetration tests. Results are shared with customers under NDA upon request.",
  },
];

/* -- Page ----------------------------------------------------------------- */

export default function PhiSecurityPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="border-b border-border py-20 text-center sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="animate-fade-up">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Security &amp; Compliance
              </span>
              <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                Patient data security
                <br />
                <span className="text-primary">
                  your compliance team will love
                </span>
              </h1>
              <p className="mx-auto max-w-xl text-lg text-muted-foreground">
                Security and compliance are not features we bolted on. They are
                architectural foundations. Every layer of {SITE_CONFIG.name} is built to
                protect patient data and satisfy the most rigorous audits.
              </p>
            </div>
          </div>
        </section>

        {/* Feature Cards */}
        <section className="section-offscreen py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Defense in Depth, Not Checkbox Compliance
              </h2>
              <p className="mx-auto max-w-xl text-muted-foreground">
                Nine layers of protection ensure PHI stays secure from the
                database to the browser and everywhere in between.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature, i) => (
                <div
                  key={feature.title}
                  className="animate-fade-up rounded-2xl border border-border bg-card p-6"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <feature.Icon
                      className="h-6 w-6 text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mb-2 font-semibold text-foreground">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Certifications: shown only once you enable one in SITE_CONFIG.compliance */}
        {(SITE_CONFIG.compliance.hipaaEnabled || SITE_CONFIG.compliance.soc2Enabled) && (
        <section className="section-offscreen border-t border-border bg-card/40 py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Certifications &amp; compliance
              </h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                Independently audited and certified across the most demanding healthcare security frameworks.
              </p>
            </div>

            {/* DEMO_CONTENT: Certification tiles below reflect developer-held
                certifications that must be earned separately. Enable
                hipaaEnabled / soc2Enabled in SITE_CONFIG once your
                deployment is certified. Remove any tile your organisation
                does not hold before going to production. */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                SITE_CONFIG.compliance.hipaaEnabled
                  ? { icon: ShieldCheck, title: "HIPAA Compliant", desc: "Full administrative, physical, and technical safeguards with BAA included on every plan." }
                  : null,
                SITE_CONFIG.compliance.soc2Enabled
                  ? { icon: Award, title: "SOC 2 Type II", desc: "Annual independent audit verifying security, availability, and confidentiality controls." }
                  : null,
                SITE_CONFIG.compliance.soc2Enabled
                  ? { icon: ShieldCheck, title: "HITRUST CSF", desc: "HITRUST Common Security Framework certification for healthcare-specific risk management." }
                  : null,
              ].filter((c): c is NonNullable<typeof c> => c !== null).map((cert, i) => (
                <div
                  key={cert.title}
                  className="animate-fade-up flex flex-col items-center rounded-2xl border border-border bg-card p-6 text-center"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <cert.icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  </div>
                  <h3 className="mb-1 font-semibold text-foreground">{cert.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{cert.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        )}

        {/* CTA */}
        <section className="section-offscreen bg-muted/50 py-16 sm:py-20">
          <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
            <div className="animate-fade-up">
              <h2 className="mb-4 text-3xl font-bold text-foreground">
                Security that stands up to scrutiny
              </h2>
              <p className="mb-8 text-muted-foreground">
                {SITE_CONFIG.name} gives your compliance team the access controls, audit trails and exports it needs.
              </p>
              <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                <Link
                  href="/register/"
                  className="inline-flex h-11 items-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                >
                  Start free trial
                </Link>
                <Link
                  href="/contact/"
                  className="inline-flex h-11 items-center rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-accent"
                >
                  Request demo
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
