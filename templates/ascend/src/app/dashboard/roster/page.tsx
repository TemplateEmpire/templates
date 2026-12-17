import type { Metadata } from "next";
import { students } from "@/lib/mock-data";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export const metadata: Metadata = { title: "Student Roster" };

const statusBadge = {
  active: "active" as const,
  "at-risk": "warning" as const,
  inactive: "error" as const,
};

const statusLabel = {
  active: "Active",
  "at-risk": "At Risk",
  inactive: "Inactive",
};

export default function RosterPage() {
  const active = students.filter((s) => s.status === "active").length;
  const atRisk = students.filter((s) => s.status === "at-risk").length;

  return (
    <div className="p-6 lg:p-8 max-w-[1200px]">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-(--text-primary)">Student Roster</h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          {students.length} learners across your organisation.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="panel p-4">
          <p className="text-2xl font-extrabold text-(--text-primary)">{students.length}</p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Total learners</p>
        </div>
        <div className="panel p-4">
          <p className="text-2xl font-extrabold text-(--brand-accent-text)">{active}</p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Active</p>
        </div>
        <div className="panel p-4">
          <p className="text-2xl font-extrabold text-(--status-away)">{atRisk}</p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">At risk</p>
        </div>
      </div>

      {/* Table */}
      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b border-(--border-default)">
              <th className="text-left text-xs font-semibold text-(--text-tertiary) px-4 py-3">Learner</th>
              <th className="text-left text-xs font-semibold text-(--text-tertiary) px-4 py-3">Department</th>
              <th className="text-center text-xs font-semibold text-(--text-tertiary) px-4 py-3">Enrolled</th>
              <th className="text-center text-xs font-semibold text-(--text-tertiary) px-4 py-3">Completed</th>
              <th className="text-left text-xs font-semibold text-(--text-tertiary) px-4 py-3">Avg Grade</th>
              <th className="text-left text-xs font-semibold text-(--text-tertiary) px-4 py-3">Last Active</th>
              <th className="text-left text-xs font-semibold text-(--text-tertiary) px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-(--border-default)">
            {students.map((student) => (
              <tr key={student.id} className="hover:bg-(--bg-elevated) transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={student.name} initials={student.initials} size="sm" />
                    <div>
                      <p className="text-sm font-medium text-(--text-primary)">{student.name}</p>
                      <p className="text-[10px] text-(--text-tertiary)">{student.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-(--text-secondary)">{student.department}</td>
                <td className="px-4 py-3 text-center text-xs font-semibold text-(--text-primary) tabular-nums">{student.enrolledCourses}</td>
                <td className="px-4 py-3 text-center text-xs font-semibold text-(--text-primary) tabular-nums">{student.completedCourses}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Progress value={student.avgGrade} variant="emerald" size="sm" className="w-16" />
                    <span className="text-xs font-semibold text-(--text-primary) tabular-nums">{student.avgGrade}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-(--text-tertiary)">{student.lastActive}</td>
                <td className="px-4 py-3">
                  <Badge variant={statusBadge[student.status]} className="text-[10px]">
                    {statusLabel[student.status]}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
