import type { Metadata } from "next";
import { Bell, MessageSquare, GitBranch, AlertCircle, Check } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { TEAM } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Notifications | Orbit",
  description: "Your notifications: mentions, assignments, and status changes.",
};

const NOTIFICATIONS = [
  {
    id: "n1",
    type: "mention",
    icon: MessageSquare,
    actorId: "m2",
    message: "mentioned you in ORB-241",
    detail: "\"@wei can you review the WebSocket adapter implementation?\"",
    time: "2 hours ago",
    read: false,
  },
  {
    id: "n2",
    type: "assigned",
    icon: AlertCircle,
    actorId: "m4",
    message: "assigned ORB-242 to you",
    detail: "Sprint velocity chart: add rolling 8-sprint average trendline",
    time: "4 hours ago",
    read: false,
  },
  {
    id: "n3",
    type: "pr",
    icon: GitBranch,
    actorId: "m3",
    message: "linked PR 287 to API-89",
    detail: "feat: add token bucket rate limiter for public endpoints",
    time: "6 hours ago",
    read: false,
  },
  {
    id: "n4",
    type: "status",
    icon: Check,
    actorId: "m1",
    message: "moved ORB-239 to In Review",
    detail: "Timeline view: add dependency arrows between tasks",
    time: "Yesterday",
    read: true,
  },
  {
    id: "n5",
    type: "mention",
    icon: MessageSquare,
    actorId: "m6",
    message: "mentioned you in ORB-238",
    detail: "\"@wei tested on iPad Pro, touch drag still broken on Safari 17.4\"",
    time: "Yesterday",
    read: true,
  },
  {
    id: "n6",
    type: "assigned",
    icon: AlertCircle,
    actorId: "m4",
    message: "assigned MOB-45 to Sara Chen",
    detail: "Push notification deep links to specific issues",
    time: "2 days ago",
    read: true,
  },
  {
    id: "n7",
    type: "pr",
    icon: GitBranch,
    actorId: "m1",
    message: "merged PR 285 for ORB-236",
    detail: "feat: global keyboard shortcut system",
    time: "3 days ago",
    read: true,
  },
];

export default function NotificationsPage() {
  const unread = NOTIFICATIONS.filter((n) => !n.read);
  const read = NOTIFICATIONS.filter((n) => n.read);

  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[800px] mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-[var(--text-primary)]" />
            <h1 className="text-lg font-bold text-[var(--text-primary)]">Notifications</h1>
            {unread.length > 0 && (
              <span className="rounded-full bg-[var(--brand-accent-solid)] px-2 py-0.5 text-[10px] font-bold text-white">
                {unread.length}
              </span>
            )}
          </div>
          <button className="text-xs text-[var(--brand-accent-text)] hover:underline">
            Mark all as read
          </button>
        </div>

        {/* Unread */}
        {unread.length > 0 && (
          <div className="mb-6">
            <h2 className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)] mb-3">Unread</h2>
            <div className="space-y-2">
              {unread.map((n) => {
                const actor = TEAM.find((m) => m.id === n.actorId);
                const Icon = n.icon;
                return (
                  <div
                    key={n.id}
                    className="flex items-start gap-3 rounded-xl border border-[var(--brand-accent-solid)]/20 bg-[var(--brand-accent-subtle)] p-4"
                  >
                    <div className="h-7 w-7 rounded-lg bg-[var(--brand-accent-solid)]/20 flex items-center justify-center shrink-0">
                      <Icon size={14} className="text-[var(--brand-accent-text)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[var(--text-primary)]">
                        <span className="font-semibold">{actor?.name}</span>{" "}
                        {n.message}
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">{n.detail}</p>
                      <p className="text-[10px] text-[var(--text-tertiary)] mt-1">{n.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Read */}
        <div>
          <h2 className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)] mb-3">Earlier</h2>
          <div className="space-y-2">
            {read.map((n) => {
              const actor = TEAM.find((m) => m.id === n.actorId);
              const Icon = n.icon;
              return (
                <div
                  key={n.id}
                  className="flex items-start gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4"
                >
                  <div className="h-7 w-7 rounded-lg bg-[var(--bg-elevated)] flex items-center justify-center shrink-0">
                    <Icon size={14} className="text-[var(--text-secondary)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text-primary)]">{actor?.name}</span>{" "}
                      {n.message}
                    </p>
                    <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5 truncate">{n.detail}</p>
                    <p className="text-[10px] text-[var(--text-tertiary)] mt-1">{n.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
