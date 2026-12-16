import type { Metadata } from "next";
import {
  GitBranch,
  MessageSquare,
  PenSquare,
  Activity,
  Layers,
  Database,
  Cloud,
  Lock,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Integrations",
  description: `Connect ${SITE.name} to the tools your team already uses: repositories, chat, design files, and 40+ more.`,
};

const INTEGRATIONS = [
  { name: "GitHub", description: "Sync branches, PRs, and commits with issues. Auto-close on merge.", icon: GitBranch, status: "live" },
  { name: "GitLab", description: "Mirror merge requests and pipelines to your project board.", icon: GitBranch, status: "live" },
  { name: "Slack", description: "Create issues from messages. Get real-time notifications in channels.", icon: MessageSquare, status: "live" },
  { name: "Design Files", description: "Embed design files on issues. Comment threads sync both ways.", icon: PenSquare, status: "live" },
  { name: "Docs Workspace", description: "Link docs to projects. Auto-generate meeting notes from sprint data.", icon: Layers, status: "live" },
  { name: "Loom", description: "Attach video walkthroughs to issues. Thumbnails render inline.", icon: Activity, status: "live" },
  { name: "Zendesk", description: "Escalate tickets to engineering issues with full context.", icon: MessageSquare, status: "live" },
  { name: "Datadog", description: "Link incidents to issues. Auto-create tasks from alert triggers.", icon: Activity, status: "live" },
  { name: "Sentry", description: "Auto-create issues from error spikes. Link stack traces.", icon: Database, status: "beta" },
  { name: "Issue Tracker", description: "One-click migration. Import projects, issues, and labels.", icon: Layers, status: "beta" },
  { name: "Jira", description: "Full migration tool. Projects, epics, sprints, and custom fields.", icon: Cloud, status: "live" },
  { name: "Okta SSO", description: "SAML 2.0 and OIDC support. SCIM provisioning included.", icon: Lock, status: "live" },
];

export default function IntegrationsPage() {
  return (
    <SiteShell>
      <section
        className="bg-[var(--bg-deep)] text-center"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(2rem, 4vh, 5rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--brand-accent-text)] mb-6">
            Integrations
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight mb-4">
            Connect your entire stack
          </h1>
          <p className="text-base text-[var(--text-secondary)] max-w-lg mx-auto">
            12 integrations live, 40+ on the roadmap. Wiring up takes minutes, not sprints.
          </p>
        </div>
      </section>

      <section
        className="bg-[var(--bg-base)]"
        style={{ paddingTop: "clamp(2rem, 4vh, 5rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {INTEGRATIONS.map((int) => {
              const Icon = int.icon;
              return (
                <div
                  key={int.name}
                  className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 hover:border-[var(--brand-accent-solid)]/40 transition-colors"
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="h-9 w-9 rounded-lg bg-[var(--bg-overlay)] flex items-center justify-center shrink-0">
                      <Icon size={18} className="text-[var(--text-secondary)]" strokeWidth={1.75} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{int.name}</h3>
                        <span
                          className={`text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded ${
                            int.status === "live"
                              ? "bg-[var(--status-done)]/15 text-[var(--status-done)]"
                              : "bg-[var(--status-in-progress)]/15 text-[var(--status-in-progress)]"
                          }`}
                        >
                          {int.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{int.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
