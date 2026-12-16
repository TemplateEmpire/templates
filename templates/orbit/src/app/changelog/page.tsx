import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Changelog",
  description: `What's new in ${SITE.name}: product updates, features, and fixes.`,
};

const CHANGELOG = [
  {
    version: "1.8.0",
    date: "2026-05-19",
    title: "Real-time presence on boards",
    items: [
      "Live cursors and avatar presence for team members viewing the same board",
      "WebSocket-based presence channel with 5s heartbeat",
      "Graceful degradation to polling on connection loss",
    ],
  },
  {
    version: "1.7.0",
    date: "2026-05-12",
    title: "Sprint velocity analytics",
    items: [
      "Rolling 8-sprint average trendline on velocity chart",
      "Cycle time scatter plot with P50/P85/P95 percentile lines",
      "Exportable analytics data to CSV",
    ],
  },
  {
    version: "1.6.2",
    date: "2026-05-06",
    title: "Timeline dependency arrows",
    items: [
      "Visual dependency arrows between tasks on the Gantt view",
      "Click to remove dependencies",
      "Automatic conflict highlighting when chains create cycles",
    ],
  },
  {
    version: "1.6.0",
    date: "2026-04-28",
    title: "Keyboard shortcut system",
    items: [
      "Global hotkeys: C (create), T (status), A (assign), ? (help)",
      "Cmd+K command palette with fuzzy search",
      "Customisable shortcut overrides in workspace settings",
    ],
  },
  {
    version: "1.5.0",
    date: "2026-04-14",
    title: "Bulk status update",
    items: [
      "Select multiple issues with X, then apply status/priority/assignee in bulk",
      "Floating action bar at bottom of issue list",
      "Undo support for bulk operations",
    ],
  },
  {
    version: "1.4.0",
    date: "2026-03-30",
    title: "OAuth 2.0 PKCE for integrations",
    items: [
      "Third-party integrations now use OAuth 2.0 PKCE flow",
      "Token refresh happens silently in the background",
      "Revoke individual integration tokens from workspace settings",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <SiteShell>
      <section
        className="bg-[var(--bg-deep)]"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(2rem, 4vh, 5rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--brand-accent-text)] mb-4">
            Changelog
          </p>
          <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-3">What&apos;s new</h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-lg">
            Product updates, new features, and bug fixes, shipped every two weeks.
          </p>
        </div>
      </section>

      <section
        className="bg-[var(--bg-base)]"
        style={{ paddingTop: "clamp(2rem, 4vh, 5rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="relative border-l-2 border-[var(--border-default)] pl-6 space-y-10">
            {CHANGELOG.map((entry) => (
              <div key={entry.version} className="relative">
                {/* Timeline dot */}
                <div className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-[var(--brand-accent-solid)] bg-[var(--bg-base)]" />

                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-bold text-[var(--brand-accent-text)]">v{entry.version}</span>
                  <span className="text-[10px] text-[var(--text-tertiary)]">{entry.date}</span>
                </div>
                <h2 className="text-base font-semibold text-[var(--text-primary)] mb-3">{entry.title}</h2>
                <ul className="space-y-1.5">
                  {entry.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                      <span className="mt-1.5 h-1 w-1 rounded-full bg-[var(--brand-accent-solid)] shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
