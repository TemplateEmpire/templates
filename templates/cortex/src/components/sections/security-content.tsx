/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
import Link from "next/link";
import {
  Shield, Lock, Eye, Server, FileCheck, Key, ArrowRight, CheckCircle,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";

const SECURITY_MEASURES = [
  { Icon: Lock, title: "Encryption", description: "AES-256 encryption at rest. TLS 1.3 for all data in transit. Customer-managed encryption keys available on Enterprise." },
  { Icon: Shield, title: "Evidence exports", description: "Export audit logs, approval history and access lists for your own security and compliance reviews." },
  { Icon: Eye, title: "PII Redaction", description: "Automatic detection and redaction of personal identifiable information in traces and logs." },
  { Icon: Server, title: "Data Residency", description: "Run your workspace in the US, EU or Asia Pacific. Trace data stays in the region you select." },
  { Icon: FileCheck, title: "Audit Logging", description: "Immutable audit trail for every API call, approval decision, and configuration change. 1-year retention." },
  { Icon: Key, title: "Access Control", description: "Role-based access control (RBAC) with granular permissions per workspace, agent, and API key. FIDO2 hardware keys and platform passkeys for admin actions." },
];

const COMPLIANCE = [
  "Data processing agreement",
  "Sub-processor list",
  "Retention settings",
  "Data export",
  "Deletion requests",
  "Access reviews",
];

export function SecurityContent() {
  return (
    <div className="py-[clamp(5rem,8vh,7rem)]">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(3rem,6vh,5rem)]">
          <div className="text-center mb-14 animate-fade-up">
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
              Security
            </p>
            <h1 className="text-[clamp(2rem,4vw,3.2rem)] font-bold tracking-tight text-(--text-primary)">
              Security is not a feature. It is the foundation.
            </h1>
            <p className="mt-4 text-lg text-(--text-secondary) max-w-2xl mx-auto">
              Every layer of Cortex is designed with security-first principles.
              Audit trails, encryption and access control are built in.
            </p>
          </div>
        </div>
      </div>

      {/* Security Measures */}
      <section className="cv-auto py-[clamp(3rem,5vh,4.5rem)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SECURITY_MEASURES.map(({ Icon, title, description }, i) => (
              <div
                key={title}
                className="animate-fade-up"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <SpotlightCard
                  spotlightColor="var(--glow-faint)"
                  className="panel p-6 h-full"
                >
                  <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-(--brand-violet-muted) border border-(--border-accent) mb-4">
                    <Icon className="w-4.5 h-4.5 text-(--brand-violet)" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-semibold text-(--text-primary) mb-2">{title}</h3>
                  <p className="text-sm text-(--text-secondary) leading-relaxed">{description}</p>
                </SpotlightCard>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Compliance */}
      <section className="cv-auto py-[clamp(2rem,4vh,3.5rem)] bg-(--bg-panel)">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 animate-fade-up">
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
              Data protection
            </p>
            <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-bold text-(--text-primary)">
              What your reviewers will ask for
            </h2>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {COMPLIANCE.map((cert, i) => (
              <span
                key={cert}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-(--border-default) bg-(--bg-surface) text-sm text-(--text-secondary) animate-scale-in"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <CheckCircle className="w-4 h-4 text-(--status-running)" aria-hidden="true" />
                {cert}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cv-auto py-[clamp(3rem,5vh,4.5rem)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-fade-up">
            <p className="text-lg text-(--text-secondary) mb-6">
              Need our security documents, or have a question?
            </p>
            <Link
              href="/contact/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-(--brand-violet) text-(--bg-deep) text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Contact security team <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
