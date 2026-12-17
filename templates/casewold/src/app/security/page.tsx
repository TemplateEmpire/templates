/* DEMO_CONTENT
 * Sample security-page content for demonstration purposes.
 * CONSULT YOUR LEGAL / SECURITY TEAM before publishing — review against
 * your actual security practices and certifications. Replace every brand
 * reference via SITE_CONFIG.
 */
import type { Metadata } from "next";
import { Shield, Lock, Bug, Server, FileCheck, Mail } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Security",
  description: `How ${SITE_CONFIG.name} protects your firm's data: encryption, access controls, compliance, and responsible disclosure.`,
  openGraph: {
    title: `Security | ${SITE_CONFIG.name}`,
    description: `How ${SITE_CONFIG.name} protects your firm's data: encryption, access controls, compliance, and responsible disclosure.`,
  },
};

// Update on every security-practices revision. Defaults to an obvious-fake
// placeholder so an unedited build is visibly wrong rather than plausibly
// out of date.
const LAST_UPDATED = "[REPLACE WITH DATE OF YOUR LAST SECURITY-PRACTICES REVIEW]";

const PRACTICES = [
  {
    icon: Lock,
    title: "Encryption",
    items: [
      { label: "In transit", detail: "All data between clients and our servers is encrypted using TLS 1.3. We enforce HSTS and reject older protocol versions." },
      { label: "At rest", detail: "Databases, file storage, and backups are encrypted with AES-256. Encryption keys are rotated quarterly and stored in a separate key management service." },
      { label: "Secrets management", detail: "API keys, credentials, and service tokens are stored in a dedicated secrets vault, never in environment variables or code repositories." },
    ],
  },
  {
    icon: Server,
    title: "Infrastructure",
    items: [
      { label: "Compliance posture", detail: "Our architecture is designed to support industry-standard compliance requirements. Our controls are designed to be independently verifiable. Consult your compliance team for current certification status." },
      { label: "Network segmentation", detail: "Production systems are isolated in private VPCs. No direct public internet access to databases or internal services." },
      { label: "DDoS protection", detail: "All endpoints sit behind enterprise-grade DDoS mitigation with automatic traffic scrubbing and rate limiting." },
    ],
  },
  {
    icon: FileCheck,
    title: "Application security",
    items: [
      { label: "Dependency scanning", detail: "All dependencies are automatically scanned for CVEs on every commit. Critical vulnerabilities trigger immediate patching with SLA < 24 hours." }, // [CUSTOMISE: replace SLA with your actual patching commitment]
      { label: "Code review", detail: "Every change requires peer review. Security-sensitive paths (auth, billing, data export) require a second review from the security team." },
      { label: "Penetration testing", detail: "Our application is designed for regular third-party security assessment. Consult your security team to establish a penetration testing programme aligned with your risk profile." },
    ],
  },
];

export default function SecurityPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <Navbar />

      <section className="relative px-6 pt-32 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.5, 0.35]} intensity={0.09} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/6 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Security
          </p>
          <h1 className="mb-5 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Security at {SITE_CONFIG.name}
          </h1>
          <p className="text-base text-(--text-secondary) max-w-xl mx-auto leading-relaxed">
            We treat security as a first-class feature. Here&apos;s how we protect your data.
          </p>
          <p className="mt-2 text-xs text-(--text-tertiary)">
            Last updated: {LAST_UPDATED}
          </p>
        </div>
      </section>

      {/* Compliance frameworks — these are legal frameworks, not held certifications */}
      <section className="px-6 pb-12">
        <p className="mx-auto max-w-3xl mb-3 text-xs font-semibold uppercase tracking-widest text-(--text-tertiary)">Compliance frameworks we align with</p>
        <div className="mx-auto max-w-3xl grid grid-cols-2 gap-3 sm:grid-cols-4 animate-enter">
          {["GDPR-Ready", "CCPA-Ready"].map((label) => (
            <div key={label} className="flex items-center justify-center gap-2 rounded-xl border border-tint/8 bg-(--bg-surface) px-4 py-3">
              <Shield className="h-4 w-4 text-(--brand-accent-text)" />
              <span className="text-xs font-semibold text-(--text-primary)">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="px-6 pb-12">
        <div className="mx-auto max-w-3xl space-y-6">
          {PRACTICES.map((practice, i) => (
            <div
              key={practice.title}
              className="rounded-2xl border border-tint/8 bg-(--bg-surface) p-6 animate-enter"
              style={{ animationDelay: `${i * 0.06 + 0.1}s` }}
            >
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--brand-accent)/10">
                  <practice.icon className="h-4.5 w-4.5 text-(--brand-accent-text)" />
                </div>
                <h2 className="text-base font-semibold text-(--text-primary)">{practice.title}</h2>
              </div>
              <div className="space-y-4">
                {practice.items.map((item) => (
                  <div key={item.label}>
                    <p className="mb-1 text-sm font-semibold text-(--text-primary)">{item.label}</p>
                    <p className="text-sm leading-relaxed text-(--text-secondary)">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Responsible disclosure */}
      <section className="px-6 pb-24">
        <div className="mx-auto max-w-3xl rounded-2xl border border-(--brand-accent)/20 bg-(--brand-accent)/5 p-8">
          <div className="mb-4 flex items-center gap-3">
            <Bug className="h-5 w-5 text-(--brand-accent-text)" />
            <h2 className="text-base font-semibold text-(--text-primary)">Responsible disclosure</h2>
          </div>
          <p className="mb-4 text-sm leading-relaxed text-(--text-secondary)">
            If you discover a security vulnerability, please report it to us privately at{" "}
            <a href={`mailto:${SITE_CONFIG.contact.security}`} className="text-(--brand-accent-text) underline decoration-current/40 underline-offset-2">{SITE_CONFIG.contact.security}</a>.
            We request that you do not publicly disclose the vulnerability until we have had a reasonable opportunity to investigate and remediate it.
          </p>
          <p className="text-sm leading-relaxed text-(--text-secondary)">
            We will acknowledge your report within 24 hours {/* [CUSTOMISE: replace with your actual acknowledgement SLA] */}, keep you informed of our progress, and credit you in our security advisories if you wish. We do not pursue legal action against researchers acting in good faith.
          </p>
          <div className="mt-5 flex items-center gap-2 text-sm font-medium">
            <Mail className="h-4 w-4 text-(--brand-accent-text)" />
            <a href={`mailto:${SITE_CONFIG.contact.security}`} className="text-(--brand-accent-text) underline decoration-current/40 underline-offset-2">{SITE_CONFIG.contact.security}</a>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
