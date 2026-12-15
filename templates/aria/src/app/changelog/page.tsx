/* DEMO_CONTENT */
/*
 * This page contains sample changelog content for demonstration purposes.
 * Replace all release notes, metrics, claims, and contact details before publishing.
 */
import type { Metadata } from "next";
import { Sparkles, Bug, Zap, Shield, Palette, RefreshCw, ArrowRight, Rocket, Clock } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Changelog",
  description: `New features, improvements, and fixes shipped to ${SITE_CONFIG.name}.`,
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

const TYPE_CONFIG: Record<ChangeType, { label: string; icon: typeof Sparkles; color: string }> = {
  feature: { label: "New", icon: Sparkles, color: "text-(--brand-accent-text) bg-(--brand-glow)" },
  improvement: { label: "Improved", icon: Zap, color: "text-severity-info bg-severity-info/10" },
  fix: { label: "Fixed", icon: Bug, color: "text-severity-warning bg-severity-warning/10" },
  security: { label: "Security", icon: Shield, color: "text-severity-success bg-severity-success/10" },
  design: { label: "Design", icon: Palette, color: "text-(--text-secondary) bg-(--glass-8)" },
};

const RELEASES: Release[] = [
  {
    version: "2.4.0",
    date: "April 24, 2026",
    title: "RAG Knowledge Base & Model Comparison",
    highlight: "New workspace retrieval controls, clearer model evaluation, and faster first-token streaming for Pro workspaces.",
    changes: [
      { type: "feature", text: "Added document collections, source previews, and per-file embedding status in RAG Manager." },
      { type: "feature", text: `Model Comparison now shows ${SITE_CONFIG.name} Pro, Reason, Fast, and Vision outputs side by side with quality metrics.` },
      { type: "improvement", text: `Reduced first-token latency for ${SITE_CONFIG.name} Fast workspaces by 28% in the default region.` },
      { type: "fix", text: "Resolved a dashboard chart resize issue on ultrawide displays." },
      { type: "security", text: "Added stricter workspace-scoped access checks for uploaded document previews." },
    ],
  },
  {
    version: "2.3.0",
    date: "March 12, 2026",
    title: "Prompt Builder & Template Library",
    highlight: "A faster way to build reusable prompts, test tone variants, and share approved templates across the team.",
    changes: [
      { type: "feature", text: "Prompt Builder now supports reusable variables, tone controls, and structured output previews." },
      { type: "feature", text: "Added launch copy, product email, release note, and help-centre template groups." },
      { type: "improvement", text: "API key management now shows last-used timestamps and clearer revoke states." },
      { type: "fix", text: "Improved keyboard focus order in auth and registration forms." },
      { type: "design", text: "Refined the dashboard navigation highlight animation for route changes." },
    ],
  },
  {
    version: "2.2.0",
    date: "February 6, 2026",
    title: "Multi-Model Support & Usage Analytics",
    highlight: `Teams can now compare ${SITE_CONFIG.name} model tiers, monitor token spend, and tune default routing per workspace.`,
    changes: [
      { type: "feature", text: `Added ${SITE_CONFIG.name} Pro, Reason, Fast, and Vision model tiers to chat and prompt workflows.` },
      { type: "feature", text: "Usage dashboard now tracks token volume, projected cost, peak hours, and rate limits." },
      { type: "feature", text: "Added webhook events for document processed, quota warning, and model-route changed." },
      { type: "improvement", text: "Settings pages now group billing, team, security, and integration controls by task." },
      { type: "fix", text: "Corrected rate-limit copy when a workspace changes plan mid-cycle." },
    ],
  },
  {
    version: "2.1.0",
    date: "January 9, 2026",
    title: "Dashboard & API Access",
    highlight: `A new dashboard shell, API playground, and developer docs for teams building ${SITE_CONFIG.name} into their own workflows.`,
    changes: [
      { type: "feature", text: "Launched REST-style API examples with typed request and response bodies." },
      { type: "feature", text: "Added dashboard KPI cards for active documents, response latency, and team activity." },
      { type: "improvement", text: "Chat composer now supports attachment context, slash hints, and a clearer send state." },
      { type: "fix", text: "Improved session handoff after registration and demo sign-in." },
      { type: "design", text: "Introduced the current glass card system across dashboard pages." },
    ],
  },
  {
    version: "2.0.0",
    date: "December 3, 2025",
    title: `${SITE_CONFIG.name} 2.0 - Workspace Rebuild`,
    highlight: "A redesigned workspace focused on speed, source transparency, and premium dark/light theme polish.",
    changes: [
      { type: "feature", text: "Rebuilt the UI on the current OKLCH token system with full dark and light theme coverage." },
      { type: "feature", text: "Streaming responses now render progressively in chat, prompt builder, and API examples." },
      { type: "feature", text: "Added enterprise SSO entry points for SAML and OIDC sign-in workflows." },
      { type: "improvement", text: "Reduced static export weight by deferring non-critical animation code." },
      { type: "security", text: "Completed a security surface review for auth, document upload, and API key flows." },
    ],
  },
];

export default function ChangelogPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

      <section className="relative px-6 pt-32 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.5, 0.35]} intensity={0.09} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/5 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            What&apos;s new
          </p>
          <h1 className="mb-4 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Changelog
          </h1>
          <p className="text-lg text-(--text-secondary)">
            Product updates, fixes, and platform improvements from the {SITE_CONFIG.name} team.
          </p>
        </div>
      </section>

      <section className="px-6 pb-12">
        <div className="mx-auto flex max-w-3xl items-center justify-between rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-5 animate-enter">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--brand-accent)/10">
              <Rocket className="h-4 w-4 text-(--brand-accent-text)" />
            </div>
            <div>
              <p className="text-sm font-semibold text-(--text-primary)">Get release notes by email</p>
              <p className="text-xs text-(--text-tertiary)">Monthly product updates, API changes, and migration notes.</p>
            </div>
          </div>
          <button type="button" className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-(--brand-accent) px-4 py-2 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)">
            Subscribe <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      <section className="px-6 pb-20">
        <div className="mx-auto max-w-3xl">
          <div className="relative space-y-12 before:absolute before:left-[18px] before:top-2 before:bottom-2 before:w-px before:bg-(--glass-8) md:before:left-[19px]">
            {RELEASES.map((release) => (
              <article key={release.version} className="relative pl-12 md:pl-14">
                <div className="absolute left-0 top-1 flex h-[38px] w-[38px] items-center justify-center rounded-full border border-(--glass-10) bg-(--bg-surface)">
                  <RefreshCw className="h-4 w-4 text-(--brand-accent-text)" />
                </div>

                <div className="mb-4">
                  <div className="mb-1 flex items-center gap-3">
                    <span className="rounded-full bg-(--brand-accent)/10 px-2.5 py-0.5 text-xs font-semibold text-(--brand-accent-text)">
                      v{release.version}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-(--text-tertiary)">
                      <Clock className="h-3 w-3" /> {release.date}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-normal tracking-tight">{release.title}</h2>
                  {release.highlight && (
                    <p className="mt-2 text-sm text-(--text-secondary)">{release.highlight}</p>
                  )}
                </div>

                <div className="space-y-2">
                  {release.changes.map((change, index) => {
                    const config = TYPE_CONFIG[change.type];
                    return (
                      <div key={`${release.version}-${index}`} className="flex items-start gap-3 rounded-xl bg-(--bg-surface) px-4 py-3">
                        <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${config.color}`}>
                          <config.icon className="h-3 w-3" />
                        </span>
                        <div className="flex-1">
                          <span className={`mr-2 text-xs font-bold uppercase tracking-wider ${config.color.split(" ")[0]}`}>
                            {config.label}
                          </span>
                          <span className="text-sm text-(--text-secondary)">{change.text}</span>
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
      <Footer />
    </>
  );
}
