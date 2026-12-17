/* DEMO_CONTENT — this page asserts SOC 2 Type II certification, GDPR
 * compliance, HIPAA readiness, encryption posture, audit-logging
 * guarantees, and a 99.9% uptime SLA. These are PLACEHOLDER
 * declarations — the kit does not ship any of the underlying controls,
 * audits, or contractual commitments. Replace EVERY declarative
 * compliance claim with [CUSTOMISE:] markers describing your own
 * verified posture, or delete this page, before publishing. Publishing
 * unverified compliance claims is regulatory and deceptive-advertising
 * risk in most jurisdictions. */

import type { Metadata } from "next";
import Link from "next/link";
import { Shield, Lock, Eye, Server, FileCheck, Globe } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { PageEntrance } from "@/components/ui/page-entrance";

export const metadata: Metadata = {
  title: "Security & Compliance",
  description:
    "Encryption at rest and in transit, audit logs, data residency and role-based access control.",
};

const MEASURES = [
  {
    icon: Shield,
    title: "Continuous monitoring",
    desc: "Access, configuration and data changes are watched around the clock, with alerts sent to your workspace owners.",
  },
  {
    icon: Globe,
    title: "Data residency and privacy tools",
    desc: "Data processing agreement, consent records, deletion requests and data exports are built in. Choose where your data is stored.",
  },
  {
    icon: Lock,
    title: "Encryption everywhere",
    desc: "AES-256 encryption at rest, TLS 1.3 in transit. Database-level encryption with customer-managed keys available on Enterprise.",
  },
  {
    icon: Eye,
    title: "Audit-ready logging",
    desc: "Immutable audit trail of every data access and mutation. Searchable, exportable, and retained per the configured retention window.",
  },
  {
    icon: Server,
    title: "Infrastructure resilience",
    desc: "Runs across several data centres in each region, with encrypted daily backups and point-in-time recovery.",
  },
  {
    icon: FileCheck,
    title: "Role-based access",
    desc: "Granular permissions by role, department, and data type. SSO enforcement via SAML 2.0 with SCIM 2.0 provisioning.",
  },
];

export default function SecurityPage() {
  return (
    <SiteShell>
      <div
        style={{
          paddingTop: "clamp(7rem, 10vh, 9rem)",
          paddingBottom: "clamp(3rem, 6vh, 8rem)",
        }}
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <PageEntrance className="text-center mb-16">
            <Badge variant="rose" className="mb-5">
              Security
            </Badge>
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-5)" }}
            >
              Your people data, fully protected
            </h1>
            <p
              className="mt-4 text-(--text-secondary) max-w-xl mx-auto"
              style={{ fontSize: "var(--step-1)" }}
            >
              Employee data is sensitive. We store the minimum, encrypt
              everything, audit all access, and never sell your data.
            </p>
          </PageEntrance>

          <ScrollReveal
            staggerClass="sr-sec"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2"
          >
            {MEASURES.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.title}
                  className="sr-sec panel p-6"
                  style={{ opacity: 0 }}
                >
                  <Icon
                    className="h-5 w-5 mb-3 text-(--brand-rose)"
                    aria-hidden="true"
                  />
                  <h3 className="font-semibold text-(--text-primary) mb-1.5">
                    {m.title}
                  </h3>
                  <p className="text-sm text-(--text-secondary) leading-relaxed">
                    {m.desc}
                  </p>
                </div>
              );
            })}
          </ScrollReveal>

          <div className="mt-12 text-center">
            <p className="text-sm text-(--text-secondary) mb-4">
              Need our control documentation or security questionnaire?
            </p>
            <Button variant="secondary" asChild>
              <Link href="/contact/">Request security docs</Link>
            </Button>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
