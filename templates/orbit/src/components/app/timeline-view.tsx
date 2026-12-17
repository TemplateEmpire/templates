import type { TimelineTask } from "@/lib/mock-data";
import { TEAM } from "@/lib/mock-data";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface TimelineViewProps {
  tasks: TimelineTask[];
  startDate: string;
  endDate: string;
}

const STATUS_COLORS: Record<string, string> = {
  done: "bg-[var(--glow-status-done-strong)] border-[var(--status-done)]",
  "in-progress": "bg-[var(--brand-teal-glow)] border-[var(--brand-teal)]",
  "in-review": "bg-[var(--brand-accent-subtle)] border-[var(--brand-accent-solid)]",
  todo: "bg-[var(--glow-status-todo-soft)] border-[var(--status-todo)]",
  backlog: "bg-[var(--bg-overlay)] border-[var(--border-subtle)]",
  cancelled: "bg-[var(--bg-surface)] border-[var(--border-subtle)]",
};

function daysBetween(a: string, b: string) {
  return Math.round(
    (new Date(b).getTime() - new Date(a).getTime()) / (1000 * 60 * 60 * 24),
  );
}

export function TimelineView({ tasks, startDate, endDate }: TimelineViewProps) {
  const totalDays = daysBetween(startDate, endDate);
  const maxRow = Math.max(...tasks.map((t) => t.row), 0);
  const rows = maxRow + 1;

  // Generate week labels
  const weekLabels: { label: string; offset: number }[] = [];
  const start = new Date(startDate);
  for (let d = 0; d < totalDays; d += 7) {
    const date = new Date(start.getTime() + d * 86400000);
    weekLabels.push({
      label: date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
      offset: (d / totalDays) * 100,
    });
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
      {/* Header: date labels */}
      <div className="relative h-8 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-hidden">
        {weekLabels.map((wl) => (
          <span
            key={wl.label}
            className="absolute top-1/2 -translate-y-1/2 text-[10px] text-[var(--text-tertiary)] whitespace-nowrap"
            style={{ left: `calc(${wl.offset}% + 4px)` }}
          >
            {wl.label}
          </span>
        ))}
      </div>

      {/* Task rows */}
      <div className="relative">
        {Array.from({ length: rows }, (_, row) => {
          const rowTasks = tasks.filter((t) => t.row === row);
          return (
            <div
              key={row}
              className={cn(
                "relative h-10 flex items-center",
                row % 2 === 0 ? "bg-transparent" : "bg-[var(--bg-deep)]/30",
              )}
            >
              {rowTasks.map((task) => {
                const startOffset = (daysBetween(startDate, task.startDate) / totalDays) * 100;
                const width = Math.max(
                  (daysBetween(task.startDate, task.endDate) / totalDays) * 100,
                  2,
                );
                const assignee = TEAM.find((m) => m.id === task.assigneeId);
                const colorClass = STATUS_COLORS[task.status] ?? STATUS_COLORS.backlog;

                return (
                  <div
                    key={task.id}
                    className={cn(
                      "absolute flex items-center gap-1.5 h-6 rounded border px-2 overflow-hidden cursor-default hover:brightness-110 transition-all",
                      colorClass,
                    )}
                    style={{
                      left: `${startOffset}%`,
                      width: `${width}%`,
                    }}
                    title={task.title}
                  >
                    {assignee && (
                      <Avatar
                        initials={assignee.initials}
                        color={assignee.avatarColor}
                        size="xs"
                        className="shrink-0"
                      />
                    )}
                    <span className="text-[10px] text-[var(--text-primary)] truncate">
                      {task.identifier}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}

        {/* Today marker */}
        {(() => {
          const todayOffset = (daysBetween(startDate, "2026-05-19") / totalDays) * 100;
          if (todayOffset < 0 || todayOffset > 100) return null;
          return (
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 w-px bg-[var(--brand-accent-solid)] opacity-60"
              style={{ left: `${todayOffset}%` }}
            >
              <span className="absolute -top-1 left-1 text-[9px] text-[var(--brand-accent-text)] font-medium">
                Today
              </span>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
