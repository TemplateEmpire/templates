import type { Metadata } from "next";
import { Clock, CheckCircle, AlertTriangle } from "lucide-react";
import { assessments } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { alternates: { canonical: "/portal/assignments/" }, title: "My Assignments" };

const myAssignments = assessments.map((a, i) => ({
  ...a,
  myStatus: i < 2 ? ("submitted" as const) : i < 4 ? ("pending" as const) : ("overdue" as const),
  myScore: i < 2 ? Math.round(a.avgScore + Math.random() * 10) : null,
}));

const statusConfig = {
  submitted: { label: "Submitted", badge: "active" as const, icon: CheckCircle },
  pending: { label: "Pending", badge: "pending" as const, icon: Clock },
  overdue: { label: "Overdue", badge: "error" as const, icon: AlertTriangle },
};

export default function AssignmentsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-(--text-primary) mb-6">My Assignments</h1>

      <div className="space-y-4">
        {myAssignments.map((a) => {
          const config = statusConfig[a.myStatus];
          const Icon = config.icon;
          return (
            <div key={a.id} className="panel p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-semibold text-(--text-primary)">{a.title}</h3>
                    <Badge variant={config.badge} className="text-[9px]">
                      <Icon className="h-2.5 w-2.5 mr-0.5" aria-hidden />
                      {config.label}
                    </Badge>
                  </div>
                  <p className="text-xs text-(--text-tertiary)">
                    {a.courseName} &middot; {a.questions} questions &middot; Due {a.dueDate}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  {a.myScore !== null ? (
                    <div>
                      <p className="text-lg font-extrabold text-(--brand-accent-text) tabular-nums">{a.myScore}%</p>
                      <p className="text-[10px] text-(--text-tertiary)">Your score</p>
                    </div>
                  ) : (
                    <p className="text-xs text-(--text-tertiary)">Not submitted</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
