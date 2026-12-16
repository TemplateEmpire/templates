/* DEMO_CONTENT: sample security copy. Publish only the statements that are
 * true of your own deployment. */
import type { Metadata } from "next";
import { Shield, Lock, Eye, Server, FileCheck, Users } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Security",
  description: `How ${SITE.name} protects your fleet data. Encryption, access controls, and compliance posture.`,
};

const SECURITY_FEATURES = [
  { icon: Lock, title: "Encryption", description: "All data is encrypted in transit (TLS 1.3) and at rest (AES-256). Database backups are encrypted and stored in geographically redundant locations." },
  { icon: Shield, title: "Backups", description: "Daily encrypted backups with a tested restore process, kept in a second region." },
  { icon: Eye, title: "Access Controls", description: "Role-based access control with granular permissions. Dispatchers, managers, drivers, and read-only roles. SAML 2.0 SSO for Enterprise plans." },
  { icon: Server, title: "Infrastructure", description: "Automated failover, DDoS protection, a web application firewall, and threat monitoring." },
  { icon: FileCheck, title: "Audit Logging", description: "Every action is logged with user ID, timestamp, and IP address. Audit logs are retained for 12 months and are exportable for compliance reviews." },
  { icon: Users, title: "Responsible Disclosure", description: `We maintain a responsible disclosure programme. Security researchers can report vulnerabilities to ${SITE.contact.security}.` },
];

export default function SecurityPage() {
  return (
    <SiteShell>
      <div style={{ paddingTop: "clamp(5rem, 10vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }} className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-14">
            <Badge variant="blue" className="inline-flex mb-4">Security</Badge>
            <h1 className="font-bold text-balance text-[var(--text-primary)] mb-4" style={{ fontSize: "var(--fs-5xl)" }}>
              Your fleet data is{" "}
              <span className="text-[var(--accent-text)]">safe with us</span>
            </h1>
            <p className="text-[var(--text-secondary)] max-w-xl mx-auto" style={{ fontSize: "var(--fs-lg)" }}>
              Security is foundational to {SITE.name}. We protect your fleet data with enterprise-grade encryption, access controls, and compliance posture.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SECURITY_FEATURES.map((feat) => (
              <div key={feat.title} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div className="size-10 rounded-lg bg-[var(--accent-subtle)] flex items-center justify-center mb-4">
                  <feat.icon className="size-5 text-[var(--accent-text)]" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-[var(--text-primary)] mb-2">{feat.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{feat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
