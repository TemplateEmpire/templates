import type { Metadata } from "next";
import { Shield, Lock, Eye, Server, FileText, Users } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Security",
  description: `${SITE.name} security: encryption, compliance, and infrastructure details.`,
};

const SECURITY_ITEMS = [
  {
    icon: Lock,
    title: "Encryption",
    description: "AES-256 encryption at rest, TLS 1.3 in transit. Database connections use certificate pinning.",
  },
  {
    icon: Shield,
    title: "Security reviews",
    description: "Regular access reviews, dependency checks and penetration tests, with a written record of each one.",
  },
  {
    icon: Eye,
    title: "Audit logs",
    description: "Every action logged with actor, timestamp, IP, and user agent. 90-day retention, extendable on Enterprise.",
  },
  {
    icon: Server,
    title: "Infrastructure",
    description: "Private networking, a web application firewall and DDoS protection, with US and EU regions.",
  },
  {
    icon: Users,
    title: "Access control",
    description: "RBAC with workspace admin, member, and viewer roles. SSO via SAML 2.0 and OIDC. SCIM provisioning.",
  },
  {
    icon: FileText,
    title: "Data processing",
    description: "Export and deletion tools for personal data. DPA available on request. Sub-processor list maintained publicly.",
  },
];

export default function SecurityPage() {
  return (
    <SiteShell>
      <section
        className="bg-[var(--bg-deep)]"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(2rem, 4vh, 5rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--brand-accent-text)] mb-6">
            Security
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight mb-4">
            Your data is our responsibility
          </h1>
          <p className="text-base text-[var(--text-secondary)] max-w-lg mx-auto">
            Enterprise-grade security on every plan. Encryption, audit logs and access control, built with zero-trust principles.
          </p>
        </div>
      </section>

      <section
        className="bg-[var(--bg-base)]"
        style={{ paddingTop: "clamp(2rem, 4vh, 5rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SECURITY_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
                  <div className="mb-4 h-9 w-9 rounded-lg bg-[var(--brand-accent-subtle)] flex items-center justify-center text-[var(--brand-accent-text)]">
                    <Icon size={18} strokeWidth={2} />
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">{item.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Responsible disclosure */}
      <section className="bg-[var(--bg-deep)] py-14 border-t border-[var(--border-subtle)]">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 text-center">
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-3">Responsible disclosure</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
            Found a vulnerability? Report it to{" "}
            <a href={`mailto:${SITE.contact.security}`} className="text-[var(--brand-accent-text)] underline underline-offset-2">
              {SITE.contact.security}
            </a>
            . We respond within 24 hours and offer bounties for qualifying reports.
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
