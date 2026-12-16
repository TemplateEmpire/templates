import type { Member } from "@/lib/mock-data";
import { Avatar } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";

interface WorkloadChartProps {
  members: Member[];
}

export function WorkloadChart({ members }: WorkloadChartProps) {
  return (
    <div className="space-y-4">
      {members.map((member) => {
        const utilization = Math.min(
          100,
          Math.round((member.assignedIssues / (member.capacity / 4)) * 100),
        );
        const isOver = utilization > 90;

        return (
          <div key={member.id} className="flex items-center gap-4">
            <Avatar
              initials={member.initials}
              color={member.avatarColor}
              size="sm"
              title={member.name}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                  {member.name}
                </span>
                <span
                  className={`text-[10px] font-medium ${
                    isOver
                      ? "text-[var(--status-urgent-text)]"
                      : "text-[var(--text-tertiary)]"
                  }`}
                >
                  {member.assignedIssues} issues · {member.capacity}p
                </span>
              </div>
              <Progress
                value={utilization}
                variant={isOver ? "default" : "teal"}
                size="sm"
              />
              <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5">{member.role}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
