/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities with inline
   `animationDelay` stagger. */
import {
  Cloud,
  Code,
  FileCheck,
  Lock,
  Mail,
  Monitor,
  Shield,
  ShieldCheck,
  Award,
  CreditCard,
  Fingerprint,
  Clock,
  Eye,
  Bug,
  Search,
  Siren,
  Server,
  Database,
  ShieldAlert,
  Globe,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

/* -- Data ----------------------------------------------------------------- */

const INFRA_ITEMS = [
  {
    Icon: Cloud,
    title: "Multi-Region Hosting",
    desc: "Hosted across multiple regions in our cloud provider's US, EU, and APAC footprints with automatic failover for maximum availability.",
  },
  {
    Icon: Lock,
    title: "Encryption Everywhere",
    desc: "All data encrypted at rest (AES-256) and in transit (TLS 1.3). Zero plaintext PHI at any layer.",
  },
  {
    Icon: Database,
    title: "Automated Backups",
    desc: "Database backups every 6 hours, retained for 90 days with point-in-time recovery.",
  },
  {
    Icon: ShieldAlert,
    title: "DDoS Protection",
    desc: "Enterprise-grade DDoS mitigation with real-time threat detection and automatic blocking at the network edge.",
  },
  {
    Icon: Globe,
    title: "Web Application Firewall",
    desc: "WAF with custom healthcare-specific rules to block OWASP threats and PHI exfiltration attempts.",
  },
];

const APP_ITEMS = [
  {
    Icon: Fingerprint,
    title: "Role-Based Access Control",
    desc: "RBAC with principle of least privilege. Every action scoped to the minimum required permissions.",
  },
  {
    Icon: Shield,
    title: "Multi-Factor Authentication",
    desc: "MFA enforced for all provider accounts. Support for TOTP, SMS, and hardware security keys.",
  },
  {
    Icon: Clock,
    title: "Automatic Session Timeout",
    desc: "Configurable session timeout (5-30 minutes) to prevent unauthorized access on unattended devices.",
  },
  {
    Icon: Eye,
    title: "PHI Masking",
    desc: "PHI masked by default with click-to-reveal. Every reveal event logged for full audit trail.",
  },
  {
    Icon: Code,
    title: "OWASP Top 10 Compliance",
    desc: "Verified quarterly through automated SAST/DAST scans and manual code review.",
  },
];

const CERTIFICATIONS = [
  {
    Icon: ShieldCheck,
    name: "HIPAA controls",
    desc: "Audit-ready reporting aligned to HIPAA Privacy and Security Rules. BAA available with qualifying plans.",
    color: "text-teal-600 dark:text-teal-400",
    bg: "bg-teal-50 dark:bg-teal-900/20",
    border: "border-teal-200 dark:border-teal-800",
  },
  {
    Icon: Award,
    name: "Continuous monitoring",
    desc: "Control coverage across security, availability, and confidentiality, mapped to SOC 2 Type II.",
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-900/20",
    border: "border-blue-200 dark:border-blue-800",
  },
  {
    Icon: FileCheck,
    name: "Evidence collection",
    desc: "Continuous evidence collection mapped to HITRUST CSF and ISO 27001 frameworks.",
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-50 dark:bg-purple-900/20",
    border: "border-purple-200 dark:border-purple-800",
  },
  {
    Icon: Monitor,
    name: "EHR interoperability",
    desc: "Native HL7 FHIR R4 connectors. ONC certification path supported for developers pursuing certified-EHR status.",
    color: "text-severity-success",
    bg: "bg-severity-success/10",
    border: "border-severity-success/30",
  },
  {
    Icon: CreditCard,
    name: "Payments control mapping",
    desc: "PCI DSS control mapping for tokenized billing flows. No PAN data stored at rest.",
    color: "text-severity-warning",
    bg: "bg-severity-warning/10",
    border: "border-severity-warning/30",
  },
];

const SECOPS_ITEMS = [
  {
    Icon: Siren,
    title: "24/7 Monitoring",
    desc: "Round-the-clock security monitoring and incident response with a 30-minute SLA for critical-severity incidents.",
  },
  {
    Icon: Search,
    title: "Penetration Testing",
    desc: "Annual third-party penetration testing by independent accredited firms with full remediation tracking.",
  },
  {
    Icon: Server,
    title: "Vulnerability Scanning",
    desc: "Weekly automated scans and quarterly manual assessments. CVEs triaged within 24 hours.",
  },
  {
    Icon: Bug,
    title: "Bug Bounty Program",
    desc: "Responsible-disclosure program for security researchers. Valid findings rewarded by severity tier.",
  },
];

/* -- Page ----------------------------------------------------------------- */

export default function SecurityPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* -- Hero -------------------------------------------------------- */}
        <section className="border-b border-border py-20 text-center sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="animate-fade-up">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                Enterprise-grade security
              </span>
              <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                Security at{" "}
                <span className="text-primary">{SITE_CONFIG.name}</span>
              </h1>
              <p className="mx-auto max-w-xl text-lg text-muted-foreground">
                Protecting patient data is not a feature we bolt on. It&apos;s the foundation everything else is built upon. Here is
                how we keep your data safe.
              </p>
            </div>
          </div>
        </section>

        {/* -- Infrastructure Security ------------------------------------- */}
        <section className="section-offscreen py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Infrastructure Security
              </h2>
              <p className="mx-auto max-w-xl text-muted-foreground">
                Built on enterprise-grade cloud infrastructure with defense-in-depth at every layer.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {INFRA_ITEMS.map((item, i) => (
                <div
                  key={item.title}
                  className="animate-fade-up rounded-2xl border border-border bg-card p-6"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <item.Icon
                      className="h-6 w-6 text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mb-2 font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* -- Application Security ---------------------------------------- */}
        <section className="section-offscreen bg-muted/50 py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Application Security
              </h2>
              <p className="mx-auto max-w-xl text-muted-foreground">
                Fine-grained access control and data protection at the
                application layer.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {APP_ITEMS.map((item, i) => (
                <div
                  key={item.title}
                  className="animate-fade-up rounded-2xl border border-border bg-card p-6"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <item.Icon
                      className="h-6 w-6 text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mb-2 font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* -- Compliance & Certifications --------------------------------- */}
        <section className="section-offscreen py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Compliance &amp; Certifications
              </h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                We hold ourselves to the highest compliance standards in
                healthcare technology.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CERTIFICATIONS.map((cert, i) => (
                <div
                  key={cert.name}
                  className={`animate-fade-up flex flex-col items-center rounded-xl border ${cert.border} ${cert.bg} p-6 text-center`}
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white/80 dark:bg-white/10">
                    <cert.Icon
                      className={`h-6 w-6 ${cert.color}`}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="font-semibold text-foreground">
                    {cert.name}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {cert.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* -- Security Operations ----------------------------------------- */}
        <section className="section-offscreen bg-muted/50 py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Security Operations
              </h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                Continuous monitoring, testing, and improvement of our security
                posture.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {SECOPS_ITEMS.map((item, i) => (
                <div
                  key={item.title}
                  className="animate-fade-up rounded-2xl border border-border bg-card p-6"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <item.Icon
                      className="h-6 w-6 text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mb-2 font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* -- Contact ----------------------------------------------------- */}
        <section className="section-offscreen py-16 sm:py-20">
          <div className="mx-auto max-w-2xl px-4 sm:px-6 text-center">
            <div className="animate-fade-up">
              <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                <Mail className="h-7 w-7 text-primary" aria-hidden="true" />
              </div>
              <h2 className="mb-3 text-2xl font-bold text-foreground">
                Report a Vulnerability
              </h2>
              <p className="mb-6 text-muted-foreground">
                Found a security issue? We appreciate responsible disclosure.
                Contact our security team and we will respond within 24 hours.
              </p>
              <div className="inline-flex flex-col gap-2 text-sm">
                <a
                  href={`mailto:${SITE_CONFIG.email.security}`}
                  className="text-primary underline hover:text-primary/80 transition-colors"
                >
                  {SITE_CONFIG.email.security}
                </a>
                <span className="text-muted-foreground">
                  Responsible disclosure:{" "}
                  <a
                    href={`mailto:${SITE_CONFIG.email.security}`}
                    className="text-primary underline hover:text-primary/80 transition-colors"
                  >
                    {SITE_CONFIG.email.security}
                  </a>
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
