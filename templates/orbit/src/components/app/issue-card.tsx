import type { Issue } from "@/lib/mock-data";
import { TEAM } from "@/lib/mock-data";
import { PriorityBadge } from "./priority-badge";
import { StatusBadge } from "./status-badge";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface IssueCardProps {
  issue: Issue;
  className?: string;
}

export function IssueCard({ issue, className }: IssueCardProps) {
  const assignee = issue.assigneeId
    ? TEAM.find((m) => m.id === issue.assigneeId)
    : null;

  return (
    <div
      role="article"
      aria-label={issue.title}
      className={cn(
        "flex flex-col gap-2.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3 hover:border-[var(--border-strong)] transition-colors cursor-default select-none",
        className,
      )}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs text-[var(--text-primary)] leading-snug flex-1 min-w-0">
          {issue.title}
        </p>
        {issue.storyPoints > 0 && (
          <span className="text-[10px] text-[var(--text-tertiary)] bg-[var(--bg-overlay)] px-1.5 py-0.5 rounded shrink-0">
            {issue.storyPoints}p
          </span>
        )}
      </div>

      {/* Footer row */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[10px] text-[var(--text-tertiary)]">{issue.identifier}</span>
        <PriorityBadge priority={issue.priority} size="sm" showLabel={false} />
        <StatusBadge status={issue.status} size="sm" />
        {issue.labels.slice(0, 1).map((label) => (
          <span
            key={label}
            className="text-[9px] px-1.5 py-0.5 rounded bg-[var(--bg-overlay)] text-[var(--text-tertiary)] border border-[var(--border-subtle)]"
          >
            {label}
          </span>
        ))}
        {assignee && (
          <Avatar
            initials={assignee.initials}
            color={assignee.avatarColor}
            size="xs"
            title={assignee.name}
            className="ml-auto"
          />
        )}
      </div>
    </div>
  );
}
