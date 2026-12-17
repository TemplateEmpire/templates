import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen, Zap, Code2, Puzzle, Shield, LifeBuoy, ArrowRight, Terminal,
} from "lucide-react";
import SiteShell from "@/components/layout/site-shell";
import { AmbientGlow } from "@/components/ui/ambient-glow";

export const metadata: Metadata = {
  title: "Docs",
  description:
    "API reference, integration guides, and tutorials for the Leasemoor PropTech platform.",
};

const BASE_URL = "https://api.leasemoor.example/v1";

const SECTIONS = [
  {
    icon: Zap,
    title: "Quick Start",
    description: "Create your first property listing and invite a tenant in under 5 minutes.",
    href: "/docs/",
    badge: "Start here",
  },
  {
    icon: Code2,
    title: "API Reference",
    description: "Full reference for properties, tenants, leases, payments, and maintenance endpoints.",
    href: "/docs/",
    badge: null,
  },
  {
    icon: Puzzle,
    title: "Integrations",
    description: "Connect Leasemoor to listing feeds, accounting, document signing, billing, and the other tools you use.",
    href: "/docs/",
    badge: null,
  },
  {
    icon: Shield,
    title: "Security & Compliance",
    description: "Privacy requests, data residency options, encryption, and audit logging.",
    href: "/docs/",
    badge: null,
  },
  {
    icon: BookOpen,
    title: "Guides",
    description: "Step-by-step tutorials for common property management workflows.",
    href: "/docs/",
    badge: null,
  },
  {
    icon: LifeBuoy,
    title: "Support",
    description: "Can&apos;t find what you need? Reach our team directly.",
    href: "/about/#contact",
    badge: null,
  },
];

const QUICK_START_CODE = `import Leasemoor from "@leasemoor/sdk";

const client = new Leasemoor({ apiKey: process.env.LEASEMOOR_API_KEY });

// Create a property listing
const property = await client.properties.create({
  address: "1240 Skyline Drive, Unit 42A",
  city: "San Francisco",
  state: "CA",
  bedrooms: 3,
  bathrooms: 3,
  monthlyRent: 4200,
});

logger.info(property.id); // "prop_abc123"`;

const POPULAR_GUIDES = [
  { title: "Import properties from CSV", tag: "Tutorial", href: "/docs/" },
  { title: "Set up automated rent collection", tag: "Payments", href: "/docs/" },
  { title: "Configure MLS auto-sync", tag: "Integration", href: "/docs/" },
];

export default function DocsPage() {
  return (
    <SiteShell>
      <div>
        {/* Hero with AmbientGlow */}
        <section className="relative section-py-lg px-4 text-center">
          <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.5, 0.35]} intensity={0.09} />
          </div>
          <div className="mx-auto max-w-3xl">
            <p
              className="text-sm font-semibold uppercase tracking-widest mb-4"
              style={{ color: "var(--brand-accent-text)" }}
            >
              Documentation
            </p>
            <h1
              className="font-display text-(length:--step-4) font-bold tracking-tight mb-5"
              style={{ color: "var(--text-primary)" }}
            >
              Everything you need to build with Leasemoor
            </h1>
            <p
              className="text-base leading-relaxed max-w-xl mx-auto"
              style={{ color: "var(--text-secondary)" }}
            >
              Guides, API reference, and integration tutorials. From first listing to production deployment.
            </p>
          </div>
        </section>

        {/* Quick Start code block */}
        <section className="px-4 pb-12">
          <div
            className="mx-auto max-w-3xl rounded-2xl border overflow-hidden"
            style={{ borderColor: "var(--scrim-white-08)", background: "var(--bg-surface)" }}
          >
            <div
              className="flex items-center gap-2 border-b px-5 py-3"
              style={{ borderColor: "var(--scrim-white-08)" }}
            >
              <Terminal size={16} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
              <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                Quick Start: install &amp; first call
              </span>
            </div>
            <div className="p-5">
              <p className="mb-3 text-xs font-mono" style={{ color: "var(--text-tertiary)" }}>
                $ npm install @leasemoor/sdk
              </p>
              <pre
                className="overflow-x-auto text-xs leading-relaxed font-mono whitespace-pre"
                style={{ color: "var(--text-secondary)" }}
              >
                {QUICK_START_CODE}
              </pre>
            </div>
          </div>
        </section>

        {/* Popular guides */}
        <section className="px-4 pb-12">
          <div className="mx-auto max-w-3xl">
            <p
              className="mb-4 text-xs font-semibold uppercase tracking-widest"
              style={{ color: "var(--brand-accent-text)" }}
            >
              Popular guides
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {POPULAR_GUIDES.map((guide) => (
                <Link
                  key={guide.title}
                  href={guide.href}
                  className="group flex flex-col rounded-xl border p-4 transition-colors"
                  style={{
                    background: "var(--bg-surface)",
                    borderColor: "var(--scrim-white-08)",
                  }}
                >
                  <span
                    className="mb-2 w-fit rounded-full px-2 py-0.5 text-xs font-medium"
                    style={{ background: "var(--brand-accent-subtle)", color: "var(--brand-accent-text)" }}
                  >
                    {guide.tag}
                  </span>
                  <span
                    className="text-sm font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {guide.title}
                  </span>
                  <span
                    className="mt-2 flex items-center gap-1 text-xs group-hover:gap-2 transition-all"
                    style={{ color: "var(--text-tertiary)" }}
                  >
                    Read guide <ArrowRight size={12} aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Section cards */}
        <section className="px-4 pb-16">
          <div className="mx-auto max-w-3xl grid gap-3 sm:grid-cols-2">
            {SECTIONS.map((section) => {
              const Icon = section.icon;
              return (
                <Link
                  key={section.title}
                  href={section.href}
                  className="group flex flex-col rounded-2xl border p-6 transition-colors"
                  style={{
                    background: "var(--bg-surface)",
                    borderColor: "var(--scrim-white-08)",
                  }}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-xl"
                      style={{ background: "var(--brand-accent-subtle)" }}
                    >
                      <Icon size={18} style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
                    </div>
                    {section.badge && (
                      <span
                        className="rounded-full px-2 py-0.5 text-xs font-medium"
                        style={{ background: "var(--brand-accent-subtle)", color: "var(--brand-accent-text)" }}
                      >
                        {section.badge}
                      </span>
                    )}
                  </div>
                  <p
                    className="mb-1 text-sm font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {section.title}
                  </p>
                  <p
                    className="flex-1 text-sm leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {section.description}
                  </p>
                  <div
                    className="mt-4 flex items-center gap-1 text-xs font-medium transition-colors"
                    style={{ color: "var(--text-tertiary)" }}
                  >
                    Read more <ArrowRight size={14} aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>

          <div
            className="mx-auto mt-4 max-w-3xl rounded-2xl border p-5 text-center"
            style={{ borderColor: "var(--scrim-white-08)", background: "var(--bg-surface)" }}
          >
            <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>
              Base URL:{" "}
              <code className="font-mono" style={{ color: "var(--text-secondary)" }}>
                {BASE_URL}
              </code>
            </p>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
