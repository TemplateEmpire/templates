"use client";

/* DEMO_CONTENT */
import { Shield, Lock, Eye, AlertTriangle } from "lucide-react";
import { MotionDiv, MotionSection } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SITE_CONFIG } from "@/lib/site-config";

const PRACTICES = [
  {
    icon: Lock,
    title: "Encryption model",
    desc: "TLS 1.3 in transit, AES-256 at rest, and envelope encryption for secrets stored in the control plane.",
  },
  {
    icon: Shield,
    title: "Compliance architecture",
    desc: "Continuous monitoring, evidence collection, and audit-ready reporting designed to support SOC 2 Type II and ISO 27001 review programmes.",
  },
  {
    icon: Eye,
    title: "Network architecture",
    desc: "Private service authentication, segmented production networks, and traffic controls at the edge gateway.",
  },
  {
    icon: AlertTriangle,
    title: "Vulnerability disclosure programme",
    desc: "Security reports route to a dedicated inbox with severity triage and coordinated disclosure.",
  },
];

const CERTS = ["Continuous monitoring", "Evidence collection", "Audit-ready reporting"];

export default function SecurityPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <MotionSection
          variants={smoothStagger}
          initial="hidden"
          animate="visible"
          className="border-b border-[var(--border-primary)] bg-[var(--bg-base)] px-4 py-24 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-3xl">
            <MotionDiv variants={smoothFadeUp}>
              <p className="font-mono text-xs text-[var(--brand-accent)]">{"// security"}</p>
              <h1 className="mt-3 text-4xl font-bold tracking-tight text-[var(--text-primary)]">
                Security is infrastructure, not a feature
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-[var(--text-secondary)]">
                Forge combines audited controls, encrypted infrastructure, and exportable evidence so engineering teams can ship without slowing security reviews.
              </p>
            </MotionDiv>
          </div>
        </MotionSection>

        <section className="border-b border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <div className="flex flex-wrap items-center gap-3">
              {CERTS.map((cert) => (
                <span
                  key={cert}
                  className="rounded-full border border-[var(--brand-accent)]/30 bg-[var(--brand-accent)]/5 px-3 py-1 font-mono text-xs text-[var(--brand-accent)]"
                >
                  {cert}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="mb-10 text-2xl font-semibold text-[var(--text-primary)]">Security practices</h2>
            <MotionDiv
              variants={smoothStagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid gap-6 sm:grid-cols-2"
            >
              {PRACTICES.map(({ icon: Icon, title, desc }) => (
                <MotionDiv
                  key={title}
                  variants={smoothFadeUp}
                  className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-6"
                >
                  <Icon className="mb-3 h-5 w-5 text-[var(--brand-accent)]" />
                  <h3 className="font-semibold text-[var(--text-primary)]">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{desc}</p>
                </MotionDiv>
              ))}
            </MotionDiv>
          </div>
        </section>

        <section className="border-t border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-4 text-xl font-semibold text-[var(--text-primary)]">Report a vulnerability</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              If you discover a security vulnerability, please email{" "}
              <a href={`mailto:${SITE_CONFIG.contact.security}`} className="text-[var(--brand-accent)] underline">
                {SITE_CONFIG.contact.security}
              </a>
              . Do not open a public GitHub issue. We acknowledge critical reports within one business day and coordinate remediation
              directly with the reporter.
            </p>
            <div className="mt-6 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-base)] p-4 font-mono text-xs text-[var(--text-secondary)]">
              <p>PGP fingerprint: [CUSTOMISE: paste your real PGP fingerprint or remove this block]</p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
