/* DEMO_CONTENT */
/*
 * This file contains fictional placeholder security content.
 * Replace all names, metrics, claims, and brand references before production use.
 */
import type { Metadata } from "next";
import { Shield, Lock, Bug, Server, FileCheck, Mail } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Security",
  description: `How ${SITE_CONFIG.name} protects your data: encryption, infrastructure, application security, and our responsible disclosure programme.`,
};

const LAST_UPDATED = "January 15, 2025";

const PRACTICES = [
  {
    icon: Lock,
    title: "Encryption",
    items: [
      { label: "In transit", detail: "TLS 1.3 minimum on every external endpoint. HSTS preload-listed. Perfect-forward-secrecy cipher suites only." },
      { label: "At rest", detail: "AES-256 encryption on all customer data. Key rotation every 12 months or on suspected compromise. Customer-managed keys available on Enterprise." },
      { label: "Secrets management", detail: "All production secrets stored in HashiCorp Vault with short-lived dynamic credentials. No long-lived API keys in production code paths." },
    ],
  },
  {
    icon: Server,
    title: "Infrastructure",
    items: [
      { label: "Compliance posture", detail: "Continuous monitoring with documented control mappings, evidence collection, and audit-ready reporting. Compliance summaries available to enterprise developers under NDA." },
      { label: "Network segmentation", detail: "Production environment isolated in a VPC with no public administrative interfaces. Service-to-service traffic over mutual TLS." },
      { label: "Traffic protection", detail: "WAF and DDoS protection at the edge. Per-account rate limits with adaptive throttling on anomalous patterns." },
    ],
  },
  {
    icon: FileCheck,
    title: "Application security",
    items: [
      { label: "Dependency review", detail: "Daily SCA scans against known vulnerability databases. Critical patches deployed within 24 hours; high within 7 days." },
      { label: "Code review", detail: "Two-reviewer requirement on every change touching auth, billing, or customer data paths. Security-team approval required for cryptography changes." },
      { label: "Security testing", detail: "Annual external penetration test by an accredited firm. Continuous fuzzing on parsers and untrusted input. Quarterly tabletop exercises." },
    ],
  },
];

export default function SecurityPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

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
            Practical controls for protecting customer content, workspace access, and AI-generated output from prompt to publication.
          </p>
          <p className="mt-2 text-xs text-(--text-tertiary)">
            Last updated: {LAST_UPDATED}
          </p>
        </div>
      </section>

      <section className="px-6 pb-12">
        <div className="mx-auto max-w-3xl animate-enter">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SITE_CONFIG.trustBadges.security.map((badge) => (
              <div key={badge} className="flex items-center justify-center gap-2 rounded-xl border border-(--glass-8) bg-(--bg-surface) px-4 py-3">
                <Shield className="h-4 w-4 text-(--brand-accent-text)" />
                <span className="text-xs font-semibold text-(--text-primary)">{badge}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pb-12">
        <div className="mx-auto max-w-3xl space-y-6">
          {PRACTICES.map((practice, i) => (
            <div
              key={practice.title}
              className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6 animate-enter"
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

      <section className="px-6 pb-24">
        <div className="mx-auto max-w-3xl rounded-2xl border border-(--brand-accent)/20 bg-(--brand-accent)/5 p-8">
          <div className="mb-4 flex items-center gap-3">
            <Bug className="h-5 w-5 text-(--brand-accent-text)" />
            <h2 className="text-base font-semibold text-(--text-primary)">Responsible disclosure</h2>
          </div>
          <p className="mb-4 text-sm leading-relaxed text-(--text-secondary)">
            If you believe you have found a vulnerability, please report it to{" "}
            <a href={`mailto:${SITE_CONFIG.contact.security}`} className="text-(--brand-accent-text) underline decoration-current/40 underline-offset-2">{SITE_CONFIG.contact.security}</a>.
          </p>
          <p className="text-sm leading-relaxed text-(--text-secondary)">
            We acknowledge valid reports within two business days, provide status updates during triage, and coordinate disclosure timing with researchers acting in good faith.
          </p>
          <div className="mt-5 flex items-center gap-2 text-sm font-medium">
            <Mail className="h-4 w-4 text-(--brand-accent-text)" />
            <a href={`mailto:${SITE_CONFIG.contact.security}`} className="text-(--brand-accent-text) underline decoration-current/40 underline-offset-2">{SITE_CONFIG.contact.security}</a>
          </div>
        </div>
      </section>

      </main>
      <Footer />
    </>
  );
}
