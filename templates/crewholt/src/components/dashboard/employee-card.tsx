import { Mail } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Employee } from "@/lib/mock-data";

type StatusBadge = "active" | "away" | "leave" | "offline" | "indigo";

function statusVariant(s: Employee["status"]): StatusBadge {
  const map: Record<Employee["status"], StatusBadge> = {
    active: "active",
    away: "away",
    "on-leave": "leave",
    remote: "indigo",
  };
  return map[s];
}

function statusLabel(s: Employee["status"]): string {
  const map: Record<Employee["status"], string> = {
    active: "Active",
    away: "Away",
    "on-leave": "On leave",
    remote: "Remote",
  };
  return map[s];
}

interface EmployeeCardProps {
  employee: Employee;
}

export function EmployeeCard({ employee: emp }: EmployeeCardProps) {
  return (
    <Card hover className="group">
      <CardContent className="pt-5">
        <div className="flex flex-col items-center text-center gap-3">
          <Avatar
            name={emp.name}
            color={emp.avatarColor}
            status={emp.status}
            size="xl"
          />
          <div>
            <p className="font-semibold text-sm text-(--text-primary)">
              {emp.name}
            </p>
            <p className="text-xs text-(--text-secondary) mt-0.5">{emp.role}</p>
          </div>

          <div className="flex flex-wrap justify-center gap-1.5">
            <Badge variant="default">{emp.department}</Badge>
            <Badge variant={statusVariant(emp.status)}>
              {statusLabel(emp.status)}
            </Badge>
          </div>

          <div className="w-full border-t border-(--border-default) pt-3 mt-1 flex flex-col gap-1.5">
            <a
              href={`mailto:${emp.email}`}
              className="flex items-center gap-2 text-xs text-(--text-tertiary) hover:text-(--brand-rose) transition-colors justify-center"
            >
              <Mail className="h-3 w-3" aria-hidden="true" />
              <span className="truncate">{emp.email}</span>
            </a>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
