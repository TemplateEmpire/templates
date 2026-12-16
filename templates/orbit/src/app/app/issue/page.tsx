import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { PriorityBadge } from "@/components/app/priority-badge";
import { StatusBadge } from "@/components/app/status-badge";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { IssueCommentForm } from "@/components/app/issue-comment-form";
import { ActivityFeed } from "@/components/app/activity-feed";
import { ISSUES, TEAM, ACTIVITY } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "ORB-241: Realtime presence indicators | Orbit",
};

export default function IssuePage() {
  const issue = ISSUES[0]; // i1: ORB-241
  const assignee = TEAM.find((m) => m.id === issue.assigneeId);

  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[1100px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-tertiary)] mb-4">
              <a href="/app/kanban/" className="hover:text-[var(--text-secondary)]">Orbit Core</a>
              <span>›</span>
              <a href="/app/kanban/" className="hover:text-[var(--text-secondary)]">Sprint 8</a>
              <span>›</span>
              <span className="text-[var(--text-secondary)]">{issue.identifier}</span>
            </div>

            {/* Issue header */}
            <div className="mb-5">
              <h1 className="text-xl font-bold text-[var(--text-primary)] mb-3 leading-snug">
                {issue.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <PriorityBadge priority={issue.priority} />
                <StatusBadge status={issue.status} />
                {issue.labels.map((label) => (
                  <Badge key={label} variant="secondary" className="text-[10px]">{label}</Badge>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 mb-5">
              <h2 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">Description</h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{issue.description}</p>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed mt-3">
                Implementation should follow the existing WebSocket connection pool pattern established in{" "}
                <span className="text-[var(--brand-accent-text)]">ORB-192</span>. Use presence channels with
                heartbeat intervals of 5s and a 15s timeout before marking a user offline.
              </p>
            </div>

            {/* Sub-tasks */}
            <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 mb-5">
              <h2 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">
                Sub-tasks <span className="text-[var(--text-tertiary)] font-normal ml-1">3</span>
              </h2>
              <ul className="space-y-2">
                {[
                  { id: "ORB-242", title: "WebSocket presence channel adapter", done: true },
                  { id: "ORB-243", title: "Presence avatar cluster UI component", done: true },
                  { id: "ORB-244", title: "Offline detection + grace period logic", done: false },
                ].map((sub) => (
                  <li key={sub.id} className="flex items-center gap-3 text-sm">
                    <span className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 ${
                      sub.done
                        ? "border-[var(--brand-teal)] bg-[var(--brand-teal)]/15"
                        : "border-[var(--border-default)] bg-[var(--bg-elevated)]"
                    }`}>
                      {sub.done && (
                        <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                          <path d="M1.5 4L3 5.5L6.5 2" stroke="var(--brand-teal)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </span>
                    <span className="text-[11px] text-[var(--text-tertiary)] font-mono">{sub.id}</span>
                    <span className={`text-xs ${sub.done ? "text-[var(--text-tertiary)] line-through" : "text-[var(--text-secondary)]"}`}>
                      {sub.title}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Activity + comment */}
            <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-4">Activity</h2>
              <ActivityFeed events={ACTIVITY.slice(0, 3)} />
              <IssueCommentForm />
            </div>
          </div>

          {/* Sidebar metadata */}
          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-4">Details</h2>
              <dl className="space-y-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-[var(--text-tertiary)]">Assignee</dt>
                  <dd className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                    {assignee && (
                      <>
                        <Avatar initials={assignee.initials} color={assignee.avatarColor} size="xs" />
                        {assignee.name}
                      </>
                    )}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[var(--text-tertiary)]">Priority</dt>
                  <dd><PriorityBadge priority={issue.priority} /></dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[var(--text-tertiary)]">Status</dt>
                  <dd><StatusBadge status={issue.status} /></dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[var(--text-tertiary)]">Story points</dt>
                  <dd className="text-[var(--text-primary)] font-medium">{issue.storyPoints ?? "-"}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[var(--text-tertiary)]">Sprint</dt>
                  <dd className="text-[var(--text-secondary)]">Sprint 8</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[var(--text-tertiary)]">Project</dt>
                  <dd className="text-[var(--text-secondary)]">VLC · Orbit Core</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[var(--text-tertiary)]">Created</dt>
                  <dd className="text-[var(--text-secondary)]">{formatDate(issue.createdAt)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[var(--text-tertiary)]">Identifier</dt>
                  <dd className="text-[var(--text-secondary)] font-mono">{issue.identifier}</dd>
                </div>
              </dl>
            </div>

            {/* Labels */}
            {issue.labels.length > 0 && (
              <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
                <h2 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">Labels</h2>
                <div className="flex flex-wrap gap-1.5">
                  {issue.labels.map((label) => (
                    <Badge key={label} variant="outline" className="text-[10px]">{label}</Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
