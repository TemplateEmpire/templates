import { CalendarDays } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { employees } from "@/lib/mock-data";
import type { LeaveRequest } from "@/lib/mock-data";

type BadgeVariant = React.ComponentProps<typeof Badge>["variant"];

function leaveTypeBadge(type: LeaveRequest["type"]): BadgeVariant {
  const map: Record<LeaveRequest["type"], BadgeVariant> = {
    vacation: "indigo",
    sick: "error",
    parental: "coral",
    personal: "default",
    bereavement: "away",
  };
  return map[type] ?? "default";
}

function statusBadge(status: LeaveRequest["status"]): BadgeVariant {
  const map: Record<LeaveRequest["status"], BadgeVariant> = {
    approved: "active",
    pending: "pending",
    rejected: "error",
  };
  return map[status] ?? "default";
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

interface LeaveItemProps {
  leave: LeaveRequest;
}

export function LeaveItem({ leave }: LeaveItemProps) {
  const emp = employees.find((e) => e.id === leave.employeeId);
  if (!emp) return null;

  return (
    <li className="flex items-center gap-3 py-3 px-4 rounded-xl hover:bg-(--bg-elevated) transition-colors">
      <Avatar name={emp.name} color={emp.avatarColor} size="sm" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-(--text-primary) truncate">
          {emp.name}
        </p>
        <p className="text-xs text-(--text-tertiary) flex items-center gap-1 mt-0.5">
          <CalendarDays className="h-3 w-3" aria-hidden="true" />
          {formatDate(leave.startDate)} – {formatDate(leave.endDate)}
        </p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <Badge variant={leaveTypeBadge(leave.type)} className="capitalize">
          {leave.type}
        </Badge>
        <Badge variant={statusBadge(leave.status)} className="capitalize">
          {leave.status}
        </Badge>
      </div>
    </li>
  );
}
