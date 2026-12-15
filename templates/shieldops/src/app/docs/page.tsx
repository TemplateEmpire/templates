import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import {
  BookOpen, Terminal, Zap, Shield, Layers, Key,
  ArrowRight, Search, ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/docs/" },
  title: "Documentation",
  description: "Complete documentation for ShieldOps: API reference, integration guides, SIEM configuration, SOAR playbooks, and threat intelligence setup.",
};

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

const SECTIONS = [
  {
    icon: Zap,
    color: "text-warning",
    bg: "bg-warning/10 border-warning/30",
    title: "Quick Start",
    desc: "Up and running in under 10 minutes. Deploy the agent, connect your first integration, and see live data.",
    links: ["Install the agent", "Connect your SIEM", "Alert triage workflow", "Your first playbook"],
  },
  {
    icon: BookOpen,
    color: "text-info",
    bg: "bg-info/10 border-info/30",
    title: "Guides",
    desc: "Step-by-step walkthroughs for common workflows and advanced configurations.",
    links: ["SOC 2 readiness", "Ransomware playbook", "Vulnerability management", "UEBA tuning", "Custom detection rules"],
  },
  {
    icon: Terminal,
    color: "text-safe",
    bg: "bg-safe/10 border-safe/30",
    title: "API Reference",
    desc: "Complete REST API documentation with request/response examples, pagination, and rate limits.",
    links: ["Authentication", "Threat feed API", "Alerts API", "Vulnerability scanning API", "Webhooks"],
  },
  {
    icon: Layers,
    color: "text-critical",
    bg: "bg-critical/10 border-critical/30",
    title: "Integrations",
    desc: `Connect ${SITE_CONFIG.name} to your existing stack with step-by-step setup guides.`,
    links: ["SIEM Connector", "EDR Platform", "Identity Provider", "Cloud Security Hub"],
  },
  {
    icon: Shield,
    color: "text-info",
    bg: "bg-info/10 border-info/30",
    title: "Platform",
    desc: "Architecture deep-dives, data retention, SSO setup, and platform administration.",
    links: ["SSO / SAML config", "Data retention", "Access control & IAM", "Compliance dashboard", "Permissions & roles", "Audit logs"],
  },
  {
    icon: Key,
    color: "text-warning",
    bg: "bg-warning/10 border-warning/30",
    title: "SDKs & CLIs",
    desc: `Official SDKs for Python, Node.js, Go, and Java. Plus the ${SITE_CONFIG.name} CLI for automation.`,
    links: ["Python SDK", "Node.js SDK", "Go SDK", "CLI reference"],
  },
] as const;

const POPULAR = [
  { title: "Getting started with Threat Intelligence", href: "#" },
  { title: "Building your first SOAR playbook", href: "#" },
  { title: "SOC 2 compliance checklist", href: "#" },
  { title: "API authentication and API keys", href: "#" },
  { title: "Tuning UEBA false positives", href: "#" },
  { title: "Vulnerability scanning quickstart", href: "#" },
  { title: "Compliance posture monitoring", href: "#" },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main id="main-content">
      {/* Hero */}
      <section
        className="border-b border-border bg-card"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-center lg:text-left">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">{SITE_CONFIG.name} Documentation</h1>
          <p className="text-muted-foreground max-w-xl mb-8 mx-auto lg:mx-0">
            Everything you need to deploy, configure, and extend the {SITE_CONFIG.name} platform.
          </p>
          {/* Search bar (demo — wire up to your search provider) */}
          <div className="flex items-center gap-3 max-w-lg mx-auto lg:mx-0 rounded-xl border border-border bg-background px-4 py-3 opacity-60 cursor-not-allowed" title="Documentation search">
            <Search className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-sm text-muted-foreground">Search documentation…</span>
            <span className="ml-auto text-xs text-muted-foreground border border-border rounded px-1.5 py-0.5 font-mono">⌘K</span>
          </div>
        </div>
      </section>

      {/* Sections grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((s, i) => (
            /* Entry animation: CSS-first .animate-fade-up with per-card
               stagger (see globals.css). Previously MotionDiv whileInView
               — pure declarative entry, no runtime state. */
            <div
              key={s.title}
              style={{ animationDelay: `${i * 60}ms` }}
              className="animate-fade-up rounded-xl border border-border bg-card p-5 hover:border-info/30 transition-colors group"
            >
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border mb-4 ${s.bg}`}>
                <s.icon className={`h-5 w-5 ${s.color}`} />
              </div>
              <h2 className="text-base font-semibold text-foreground mb-2">{s.title}</h2>
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{s.desc}</p>
              <ul className="space-y-1.5">
                {s.links.map((l) => (
                  <li key={l}>
                    {/* DEMO_CONTENT: replace with real docs route */}
                    <span className="flex items-center gap-2 text-sm text-muted-foreground cursor-default">
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                      {l}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Popular articles */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <h2 className="text-xl font-semibold text-foreground mb-6 text-center lg:text-left">Popular Articles</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {POPULAR.map((p) => (
              <Link key={p.title} href={p.href}
                className="flex items-center justify-between rounded-lg border border-border bg-background px-4 py-3 text-sm text-muted-foreground hover:text-foreground hover:border-info/30 transition-colors"
              >
                {p.title}
                <ExternalLink className="h-3.5 w-3.5 shrink-0 ml-2 opacity-50" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      </main>
      <SiteFooter />
    </div>
  );
}

