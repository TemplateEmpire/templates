import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { Avatar } from "@/components/ui/avatar";
import { ACTIVITY, TEAM } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Activity | Orbit",
  description: "Recent activity across all projects.",
};

const EXTENDED_ACTIVITY = [
  ...ACTIVITY,
  {
    id: "a7",
    type: "status" as const,
    issueId: "i17",
    issueIdentifier: "MOB-38",
    issueTitle: "Dark mode support",
    actorId: "m2",
    message: "marked as Done",
    timestamp: "2026-05-18T10:30:00Z",
  },
  {
    id: "a8",
    type: "comment" as const,
    issueId: "i3",
    issueIdentifier: "API-89",
    issueTitle: "Rate limiting for public API",
    actorId: "m5",
    message: "left a comment",
    timestamp: "2026-05-17T15:45:00Z",
  },
  {
    id: "a9",
    type: "created" as const,
    issueId: "i11",
    issueIdentifier: "ORB-230",
    issueTitle: "Custom fields on issues",
    actorId: "m4",
    message: "created",
    timestamp: "2026-05-17T09:12:00Z",
  },
  {
    id: "a10",
    type: "assigned" as const,
    issueId: "i4",
    issueIdentifier: "MOB-42",
    issueTitle: "Offline mode queue mutations",
    actorId: "m1",
    message: "assigned to Sara Chen",
    timestamp: "2026-05-16T14:20:00Z",
  },
  {
    id: "a11",
    type: "label" as const,
    issueId: "i12",
    issueIdentifier: "ORB-231",
    issueTitle: "AI-powered issue triage",
    actorId: "m4",
    message: "added label 'ai'",
    timestamp: "2026-05-16T11:08:00Z",
  },
  {
    id: "a12",
    type: "closed" as const,
    issueId: "i15",
    issueIdentifier: "ORB-237",
    issueTitle: "Bulk status update",
    actorId: "m2",
    message: "closed",
    timestamp: "2026-05-15T17:00:00Z",
  },
];

const TYPE_COLORS: Record<string, string> = {
  comment: "var(--brand-accent-solid)",
  status: "var(--brand-teal)",
  assigned: "var(--status-todo)",
  created: "var(--status-done)",
  closed: "var(--status-done)",
  label: "var(--status-in-progress)",
};

export default function ActivityPage() {
  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[900px] mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-bold text-[var(--text-primary)]">Activity Feed</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">Recent activity across all projects and team members.</p>
        </div>

        {/* Filter bar */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {["All", "Comments", "Status changes", "Assignments", "Created"].map((filter) => (
            <button
              key={filter}
              className={`rounded-full px-3 py-1 text-[11px] font-medium border transition-colors ${
                filter === "All"
                  ? "border-[var(--brand-accent-solid)] bg-[var(--brand-accent-subtle)] text-[var(--brand-accent-text)]"
                  : "border-[var(--border-default)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Timeline */}
        <div className="relative border-l-2 border-[var(--border-default)] pl-6 space-y-5">
          {EXTENDED_ACTIVITY.map((event) => {
            const actor = TEAM.find((m) => m.id === event.actorId);
            return (
              <div key={event.id} className="relative">
                <div
                  className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2"
                  style={{
                    borderColor: TYPE_COLORS[event.type] ?? "var(--border-default)",
                    backgroundColor: "var(--bg-base)",
                  }}
                />
                <div className="flex items-start gap-3">
                  {actor && <Avatar initials={actor.initials} color={actor.avatarColor} size="sm" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[var(--text-primary)]">
                      <span className="font-semibold">{actor?.name ?? "Unknown"}</span>{" "}
                      <span className="text-[var(--text-secondary)]">{event.message}</span>
                    </p>
                    <a href="/app/issue/" className="text-xs text-[var(--brand-accent-text)] hover:underline">
                      {event.issueIdentifier}: {event.issueTitle}
                    </a>
                    <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5">
                      {new Date(event.timestamp).toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
