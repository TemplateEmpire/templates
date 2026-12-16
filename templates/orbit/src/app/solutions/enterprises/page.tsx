import type { Metadata } from "next";
import Link from "next/link";
import { Shield, Lock, FileText, Users, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Orbit for Enterprise",
  description: `${SITE.name} Enterprise: SSO, SCIM, audit logs, compliance, and dedicated support.`,
  alternates: { canonical: "/solutions/enterprises/" },
};

const BENEFITS = [
  {
    icon: Lock,
    title: "SSO & SCIM",
    description: "SAML 2.0 and OIDC with Okta, Azure AD, and Google Workspace. SCIM auto-provisioning.",
  },
  {
    icon: FileText,
    title: "Audit logs",
    description: "Every action logged with actor, timestamp, and IP. Export to your SIEM. 90-day retention, extendable.",
  },
  {
    icon: Shield,
    title: "Security reviews",
    description: "Penetration testing, vulnerability management and a completed security questionnaire on request.",
  },
  {
    icon: Users,
    title: "Dedicated support",
    description: "Private Slack channel, named account manager, 4-hour SLA on P0 issues. Custom onboarding.",
  },
];

export default function EnterprisesPage() {
  return (
    <SiteShell>
      <section
        className="bg-[var(--bg-deep)]"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--brand-accent-text)] mb-6">
            Solutions / Enterprise
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight mb-4">
            Enterprise-grade control, startup-grade speed
          </h1>
          <p className="text-base text-[var(--text-secondary)] max-w-lg mx-auto mb-8">
            SSO, audit logs, compliance, and dedicated support for organisations that need control without sacrificing velocity.
          </p>
          <Button size="lg" asChild>
            <Link href="/contact/">
              Talk to sales <ArrowRight size={15} />
            </Link>
          </Button>
        </div>
      </section>

      <section
        className="bg-[var(--bg-base)]"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
                  <div className="mb-4 h-9 w-9 rounded-lg bg-[var(--brand-accent-subtle)] flex items-center justify-center text-[var(--brand-accent-text)]">
                    <Icon size={18} strokeWidth={2} />
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">{b.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{b.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="bg-[var(--bg-deep)] py-14 border-y border-[var(--border-subtle)]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-tertiary)] mb-6">
            Trusted by security teams at
          </p>
          <div className="flex flex-wrap justify-center gap-8 text-sm font-semibold text-[var(--text-secondary)]">
            {["Flux Technologies", "Strata AI", "Orbit Labs", "Luminary Cloud", "NovaPay"].map((co) => (
              <span key={co}>{co}</span>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
