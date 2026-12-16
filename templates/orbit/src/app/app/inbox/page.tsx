import type { Metadata } from "next";
import { Inbox, MessageSquare, GitBranch, AlertCircle } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Avatar } from "@/components/ui/avatar";
import { TEAM } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Inbox | Orbit",
  description: "Your inbox: mentions, assignments, and items requiring your attention.",
};

const INBOX_ITEMS = [
  {
    id: "ib1",
    type: "mention",
    icon: MessageSquare,
    actorId: "m2",
    subject: "ORB-241: Realtime presence indicators",
    preview: "@wei can you review the WebSocket adapter implementation? The heartbeat interval might need tuning.",
    time: "2h ago",
    unread: true,
  },
  {
    id: "ib2",
    type: "review",
    icon: GitBranch,
    actorId: "m3",
    subject: "PR 287: Rate limiter for public endpoints",
    preview: "Requesting your review: token bucket implementation with Redis backing store.",
    time: "4h ago",
    unread: true,
  },
  {
    id: "ib3",
    type: "blocker",
    icon: AlertCircle,
    actorId: "m6",
    subject: "ORB-238: iOS Safari drag regression",
    preview: "QA confirmed this blocks the mobile release. Needs urgent fix before sprint end.",
    time: "6h ago",
    unread: true,
  },
  {
    id: "ib4",
    type: "mention",
    icon: MessageSquare,
    actorId: "m4",
    subject: "Sprint 8 planning follow-up",
    preview: "We need to re-estimate ORB-242 after the scope change. Can you update the points?",
    time: "Yesterday",
    unread: false,
  },
  {
    id: "ib5",
    type: "review",
    icon: GitBranch,
    actorId: "m1",
    subject: "PR 285: Keyboard shortcut system",
    preview: "Merged. Nice work on the conflict resolution logic.",
    time: "2d ago",
    unread: false,
  },
];

export default function InboxPage() {
  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[800px] mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Inbox size={18} className="text-[var(--text-primary)]" />
            <h1 className="text-lg font-bold text-[var(--text-primary)]">Inbox</h1>
            <span className="rounded-full bg-[var(--brand-accent-solid)] px-2 py-0.5 text-[10px] font-bold text-white">
              {INBOX_ITEMS.filter((i) => i.unread).length}
            </span>
          </div>
          <button className="text-xs text-[var(--brand-accent-text)] hover:underline">
            Mark all read
          </button>
        </div>

        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden divide-y divide-[var(--border-subtle)]">
          {INBOX_ITEMS.map((item) => {
            const actor = TEAM.find((m) => m.id === item.actorId);
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className={`flex items-start gap-3 p-4 hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer ${
                  item.unread ? "bg-[var(--brand-accent-subtle)]" : ""
                }`}
              >
                {actor && <Avatar initials={actor.initials} color={actor.avatarColor} size="sm" />}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <Icon size={12} className="text-[var(--text-tertiary)] shrink-0" />
                    <p className={`text-xs truncate ${item.unread ? "font-semibold text-[var(--text-primary)]" : "text-[var(--text-secondary)]"}`}>
                      {item.subject}
                    </p>
                  </div>
                  <p className="text-[11px] text-[var(--text-tertiary)] truncate">{item.preview}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.unread && (
                    <span className="h-2 w-2 rounded-full bg-[var(--brand-accent-solid)]" />
                  )}
                  <span className="text-[10px] text-[var(--text-tertiary)]">{item.time}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
