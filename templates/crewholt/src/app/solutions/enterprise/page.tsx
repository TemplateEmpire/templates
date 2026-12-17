/* DEMO_CONTENT — this enterprise page makes compliance claims (SOC 2,
 * GDPR, HIPAA) and SLA commitments that are PLACEHOLDER declarations.
 * The kit does not ship any underlying controls, audits, or signed
 * contractual obligations. Replace every declarative compliance / SLA
 * claim with [CUSTOMISE:] markers reflecting your own verified posture,
 * or delete the corresponding sections, before publishing. */

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Shield, Lock, Headphones, Database } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { PageEntrance } from "@/components/ui/page-entrance";

export const metadata: Metadata = {
  title: "Crewholt for Enterprise",
  description:
    "SSO, SAML, audit logs, HRIS migration, a dedicated contact and an uptime SLA for large organisations.",
  alternates: { canonical: "/solutions/enterprise/" },
};

const BENEFITS = [
  {
    icon: Lock,
    title: "SSO & SAML 2.0",
    desc: "Single sign-on with any SAML 2.0 provider. Enforce MFA and session policies.",
  },
  {
    icon: Shield,
    title: "Audit logs & compliance",
    desc: "Full audit trail of every data access and mutation. Export it for your own security and compliance reviews.",
  },
  {
    icon: Database,
    title: "HRIS data migration",
    desc: "We move your people, leave and review records from your current system and map the fields for you.",
  },
  {
    icon: Headphones,
    title: "Dedicated Customer Success",
    desc: "Named CSM, quarterly business reviews, an uptime SLA and priority support.",
  },
];

export default function EnterprisePage() {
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
              Enterprise
            </Badge>
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-5)" }}
            >
              Enterprise-grade people platform
            </h1>
            <p
              className="mt-4 text-(--text-secondary) max-w-xl mx-auto"
              style={{ fontSize: "var(--step-1)" }}
            >
              For organisations with 1,000+ employees that need SSO, compliance,
              dedicated support, and custom integrations.
            </p>
            <div className="mt-8">
              <Button variant="default" size="lg" asChild>
                <Link href="/contact/">
                  Talk to sales
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </PageEntrance>

          <ScrollReveal
            staggerClass="sr-ent"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2"
          >
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="sr-ent panel p-6"
                  style={{ opacity: 0 }}
                >
                  <Icon
                    className="h-5 w-5 mb-3 text-(--brand-rose)"
                    aria-hidden="true"
                  />
                  <h3 className="font-semibold text-(--text-primary) mb-1.5">
                    {b.title}
                  </h3>
                  <p className="text-sm text-(--text-secondary) leading-relaxed">
                    {b.desc}
                  </p>
                </div>
              );
            })}
          </ScrollReveal>
        </div>
      </div>
    </SiteShell>
  );
}
