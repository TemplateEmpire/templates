import type { Metadata } from "next";
import Link from "next/link";
import { Book, Code, Rocket, Settings, Shield, Zap } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { PageEntrance } from "@/components/ui/page-entrance";

export const metadata: Metadata = {
  title: "Documentation",
  description:
    "Guides, API reference, and tutorials for setting up and customising Crewholt.",
};

const DOC_SECTIONS = [
  {
    icon: Rocket,
    title: "Getting Started",
    desc: "Set up your workspace, import employees, and configure your first leave policy in under 10 minutes.",
    badge: "Start here",
  },
  {
    icon: Book,
    title: "User Guides",
    desc: "Step-by-step walkthroughs for directory management, performance reviews, recruitment, and onboarding.",
    badge: null,
  },
  {
    icon: Settings,
    title: "Admin Configuration",
    desc: "Workspace settings, notification rules, approval chains, custom fields, and role-based access setup.",
    badge: null,
  },
  {
    icon: Code,
    title: "API Reference",
    desc: "RESTful API with OpenAPI spec. Manage employees, leave, reviews, and org structure programmatically.",
    badge: "Growth+",
  },
  {
    icon: Zap,
    title: "Integrations",
    desc: "Connect chat, calendar, recruiting and payroll tools. Webhook setup and event reference.",
    badge: null,
  },
  {
    icon: Shield,
    title: "Security & Compliance",
    desc: "SSO/SAML setup, audit log queries, data export, and SCIM provisioning configuration.",
    badge: "Enterprise",
  },
];

export default function DocsPage() {
  return (
    <SiteShell>
      <div
        style={{
          paddingTop: "clamp(7rem, 10vh, 9rem)",
          paddingBottom: "clamp(3rem, 6vh, 8rem)",
        }}
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <PageEntrance className="mb-14">
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-4)" }}
            >
              Documentation
            </h1>
            <p
              className="mt-3 text-(--text-secondary)"
              style={{ fontSize: "var(--step-0)" }}
            >
              Everything you need to set up, configure, and extend Crewholt.
            </p>
          </PageEntrance>

          <ScrollReveal
            staggerClass="sr-doc"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {DOC_SECTIONS.map((doc) => {
              const Icon = doc.icon;
              return (
                <Link
                  key={doc.title}
                  href="/docs/"
                  className="sr-doc panel p-6 hover:border-(--border-hover) hover:shadow-sm transition-all group"
                  style={{ opacity: 0 }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <Icon
                      className="h-5 w-5 text-(--brand-rose)"
                      aria-hidden="true"
                    />
                    {doc.badge && (
                      <Badge variant="rose" className="text-[10px]">
                        {doc.badge}
                      </Badge>
                    )}
                  </div>
                  <h2 className="font-semibold text-(--text-primary) text-sm mb-1.5 group-hover:text-(--brand-rose) transition-colors">
                    {doc.title}
                  </h2>
                  <p className="text-xs text-(--text-secondary) leading-relaxed">
                    {doc.desc}
                  </p>
                </Link>
              );
            })}
          </ScrollReveal>
        </div>
      </div>
    </SiteShell>
  );
}
