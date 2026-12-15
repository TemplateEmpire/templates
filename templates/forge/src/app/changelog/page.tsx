import type { Metadata } from "next";
import { Sparkles, Bug, Zap, Shield, Palette, RefreshCw, ArrowRight, Rocket, Clock } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SITE_CONFIG } from "@/lib/site-config";

/* DEMO_CONTENT */

export const metadata: Metadata = {
  title: "Changelog",
  description: `Every improvement, feature, and fix shipped to the ${SITE_CONFIG.name} developer platform.`,
};

type ChangeType = "feature" | "improvement" | "fix" | "security" | "design";

interface ChangeEntry {
  type: ChangeType;
  text: string;
}

interface Release {
  version: string;
  date: string;
  title: string;
  highlight?: string;
  changes: ChangeEntry[];
}

const TYPE_CONFIG: Record<ChangeType, { label: string; icon: typeof Sparkles; color: string; bg: string }> = {
  feature: {
    label: "New",
    icon: Sparkles,
    color: "text-[var(--accent-violet)]",
    bg: "bg-[var(--accent-violet)]/10",
  },
  improvement: {
    label: "Improved",
    icon: Zap,
    color: "text-[var(--brand-accent)]",
    bg: "bg-[var(--brand-accent)]/10",
  },
  fix: {
    label: "Fixed",
    icon: Bug,
    color: "text-[var(--status-warning)]",
    bg: "bg-[var(--status-warning)]/10",
  },
  security: {
    label: "Security",
    icon: Shield,
    color: "text-[var(--status-success)]",
    bg: "bg-[var(--status-success)]/10",
  },
  design: {
    label: "Design",
    icon: Palette,
    color: "text-[var(--accent-red)]",
    bg: "bg-[var(--accent-red)]/10",
  },
};

const RELEASES: Release[] = [
  {
    version: "3.2.0",
    date: "January 12, 2025",
    title: "API Playground & Deployment Templates",
    highlight: "Expanded REST playground examples, deployment templates, and clearer dashboard workflows for developer customisation.",
    changes: [
      {
        type: "feature",
        text: `REST API examples - browse ${SITE_CONFIG.name} resources with request and response previews`,
      },
      {
        type: "feature",
        text: "Deployment templates - ship Vercel, Fly.io, and container-based examples with region-aware defaults",
      },
      {
        type: "feature",
        text: "API Playground - interactive REST request builder with static response previews",
      },
      {
        type: "improvement",
        text: "Webhook delivery retries now surface the next attempt time and endpoint response body in the dashboard",
      },
      {
        type: "improvement",
        text: "SDK auto-pagination now supports cursor-based and offset-based endpoints",
      },
      {
        type: "fix",
        text: "Fixed playground copy that drifted after key-rotation UI updates",
      },
      {
        type: "security",
        text: "Added mutual TLS (mTLS) support for webhook endpoints",
      },
    ],
  },
  {
    version: "3.1.0",
    date: "December 3, 2024",
    title: "Webhook Studio & Event Replay",
    highlight: "Debug webhooks visually with the new Webhook Studio. Replay failed events with one click.",
    changes: [
      {
        type: "feature",
        text: "Webhook Studio: visual debugger with request/response inspector, timeline view, and payload diff",
      },
      {
        type: "feature",
        text: "Event Replay: resend any failed webhook delivery from the event log with one click",
      },
      {
        type: "feature",
        text: "Webhook signature rotation: rotate signing secrets with zero-downtime dual-key verification",
      },
      {
        type: "improvement",
        text: "Event log now retains 90 days of history (up from 30) on all paid plans",
      },
      {
        type: "improvement",
        text: "Dashboard webhook metrics now update in real-time via WebSocket",
      },
      {
        type: "fix",
        text: "Resolved retry backoff not respecting Retry-After headers from endpoints",
      },
      {
        type: "fix",
        text: "Fixed event filter incorrectly matching wildcard patterns with nested dots",
      },
      {
        type: "design",
        text: "Redesigned event log table with inline payload preview and expandable rows",
      },
    ],
  },
  {
    version: "3.0.0",
    date: "October 28, 2024",
    title: `${SITE_CONFIG.name} 3.0: SDK Rewrite & Usage Analytics`,
    highlight: "Complete SDK rewrite with tree-shakeable modules, plus a new usage analytics dashboard with cost forecasting.",
    changes: [
      {
        type: "feature",
        text: "TypeScript, Python, Go, and Rust SDKs completely rewritten with tree-shakeable ESM/CJS dual output",
      },
      {
        type: "feature",
        text: "Usage Analytics dashboard: request volume, latency percentiles, error rates, and cost forecasting",
      },
      {
        type: "feature",
        text: "API versioning: pin SDK clients to a specific API version with automatic deprecation warnings",
      },
      {
        type: "feature",
        text: "Team workspaces: invite team members, assign roles (Admin, Developer, Viewer), and share API keys",
      },
      {
        type: "improvement",
        text: `SDK bundle size reduced by 72% with modular imports (e.g., ${SITE_CONFIG.api.sdkPackage}/webhooks)`,
      },
      {
        type: "improvement",
        text: "CLI init command now scaffolds project boilerplate with environment detection",
      },
      {
        type: "security",
        text: "SOC 2 Type II evidence export added for audit logs, access reviews, and key rotation events",
      },
      {
        type: "security",
        text: "API keys now use one-way hashing. Raw keys are only shown once at creation",
      },
      {
        type: "design",
        text: "New dashboard design system with monospace accents and terminal-inspired UI",
      },
    ],
  },
  {
    version: "2.4.0",
    date: "September 15, 2024",
    title: "Rate Limit Controls & Key Scoping",
    highlight: "Fine-grained rate limit configuration per key and per endpoint, plus scoped API keys for least-privilege access.",
    changes: [
      {
        type: "feature",
        text: "Per-key rate limit overrides: set custom limits for individual API keys independent of plan defaults",
      },
      {
        type: "feature",
        text: "Scoped API keys: restrict keys to specific endpoints, methods, and IP ranges",
      },
      {
        type: "feature",
        text: "Rate limit dashboard: visualise consumption patterns and identify keys approaching limits",
      },
      {
        type: "improvement",
        text: "Rate limit headers now include X-RateLimit-Policy for programmatic limit detection",
      },
      {
        type: "improvement",
        text: "Key creation flow redesigned with scope selector and expiry date picker",
      },
      {
        type: "fix",
        text: "Fixed rate limiter not resetting counters correctly at UTC midnight boundary",
      },
      {
        type: "security",
        text: "Added IP allowlisting for API keys, restrict usage to trusted CIDR ranges",
      },
    ],
  },
  {
    version: "2.3.0",
    date: "August 5, 2024",
    title: `${SITE_CONFIG.name} 2.3: Developer Portal Rebuild`,
    highlight: "Ground-up rebuild of the developer portal with a new design system, faster navigation, and improved search.",
    changes: [
      {
        type: "feature",
        text: "New developer portal built on Next.js App Router with instant page transitions",
      },
      {
        type: "feature",
        text: "Full-text search across all docs, API reference, and changelog entries",
      },
      {
        type: "feature",
        text: "Two-factor authentication via TOTP authenticator apps",
      },
      {
        type: "improvement",
        text: "Dashboard page load times reduced by 55% with streaming SSR and edge caching",
      },
      {
        type: "improvement",
        text: "CLI now supports --json flag on all commands for scripting and CI pipelines",
      },
      {
        type: "fix",
        text: "Resolved session tokens not refreshing correctly after password change",
      },
      {
        type: "design",
        text: "Introduced dark-first design system with OKLCH colour space and CSS custom properties",
      },
    ],
  },
];

export default function ChangelogPage() {
  return (
    <>
      <SiteHeader />

      <main id="main-content">
        {/* Hero */}
        <section className="border-b border-[var(--border-primary)] bg-[var(--bg-base)] px-4 py-24 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-xs text-[var(--brand-accent)]">{"// what's new"}</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-[var(--text-primary)]">Changelog</h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              Every improvement, feature, and fix, shipped transparently.
            </p>
          </div>
        </section>

        {/* Subscribe banner */}
        <section className="px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-3xl items-center justify-between rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)]/70 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-deep)]">
                <Rocket className="h-4 w-4 text-[var(--brand-accent)]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Stay up to date</p>
                <p className="text-xs text-[var(--text-tertiary)]">Get release notes delivered to your inbox.</p>
              </div>
            </div>
            <button className="flex items-center gap-1.5 rounded-full bg-[var(--brand-accent)] px-4 py-2 text-sm font-medium text-[var(--bg-deep)] transition-all hover:bg-[var(--brand-accent-hover)] hover:shadow-[0_0_24px_var(--brand-glow-strong)]">
              Subscribe <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* Timeline */}
        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <div className="relative space-y-12 before:absolute before:bottom-2 before:left-[18px] before:top-2 before:w-px before:bg-[var(--border-primary)] md:before:left-[19px]">
              {RELEASES.map((release) => (
                <article key={release.version} className="relative pl-12 md:pl-14">
                  {/* Timeline dot */}
                  <div className="absolute left-0 top-1 flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)]">
                    <RefreshCw className="h-4 w-4 text-[var(--brand-accent)]" />
                  </div>

                  {/* Version header */}
                  <div className="mb-4">
                    <div className="mb-1 flex items-center gap-3">
                      <span className="rounded-full bg-[var(--brand-accent)]/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--brand-accent)]">
                        v{release.version}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                        <Clock className="h-3 w-3" /> {release.date}
                      </span>
                    </div>
                    <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">{release.title}</h2>
                    {release.highlight && <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{release.highlight}</p>}
                  </div>

                  {/* Changes */}
                  <div className="space-y-2">
                    {release.changes.map((change, j) => {
                      const config = TYPE_CONFIG[change.type];
                      return (
                        <div
                          key={j}
                          className="flex items-start gap-3 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-surface)]/70 px-4 py-3"
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${config.bg} ${config.color}`}
                          >
                            <config.icon className="h-3 w-3" />
                          </span>
                          <div className="flex-1">
                            <span className={`mr-2 font-mono text-[10px] font-bold uppercase tracking-wider ${config.color}`}>
                              {config.label}
                            </span>
                            <span className="text-sm text-[var(--text-secondary)]">{change.text}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
