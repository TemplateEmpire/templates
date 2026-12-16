import type { Metadata } from "next";
import { students, courses } from "@/lib/mock-data";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Gradebook" };

/* Generate mock grades for each student × course */
const gradeData = students.map((student) => ({
  ...student,
  grades: courses.map((course) => ({
    courseId: course.id,
    courseName: course.title.split(":")[0].slice(0, 20),
    grade: Math.max(0, Math.min(100, student.avgGrade + Math.floor((Math.random() - 0.5) * 20))),
    status: Math.random() > 0.2 ? ("graded" as const) : ("pending" as const),
  })),
}));

function gradeColor(grade: number): string {
  if (grade >= 90) return "text-(--brand-accent-text)";
  if (grade >= 80) return "text-(--brand-blue)";
  if (grade >= 70) return "text-(--brand-xp)";
  return "text-(--status-error)";
}

export default function GradebookPage() {
  return (
    <div className="p-6 lg:p-8 max-w-[1200px]">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-(--text-primary)">Gradebook</h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          View and manage grades across all courses and learners.
        </p>
      </div>

      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr className="border-b border-(--border-default)">
              <th className="text-left text-xs font-semibold text-(--text-tertiary) px-4 py-3 sticky left-0 bg-(--bg-surface) z-10">Learner</th>
              {courses.map((c) => (
                <th key={c.id} className="text-center text-[10px] font-semibold text-(--text-tertiary) px-3 py-3 max-w-[100px]">
                  <span className="line-clamp-2">{c.title.slice(0, 24)}</span>
                </th>
              ))}
              <th className="text-center text-xs font-semibold text-(--text-tertiary) px-4 py-3">Avg</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-(--border-default)">
            {gradeData.map((student) => {
              const avg = Math.round(student.grades.reduce((s, g) => s + g.grade, 0) / student.grades.length);
              return (
                <tr key={student.id} className="hover:bg-(--bg-elevated) transition-colors">
                  <td className="px-4 py-3 sticky left-0 bg-(--bg-surface) z-10">
                    <div className="flex items-center gap-2">
                      <Avatar name={student.name} initials={student.initials} size="sm" />
                      <span className="text-xs font-medium text-(--text-primary) whitespace-nowrap">{student.name}</span>
                    </div>
                  </td>
                  {student.grades.map((g) => (
                    <td key={g.courseId} className="text-center px-3 py-3">
                      {g.status === "pending" ? (
                        <Badge variant="default" className="text-[9px]">Pending</Badge>
                      ) : (
                        <span className={`text-xs font-bold tabular-nums ${gradeColor(g.grade)}`}>{g.grade}</span>
                      )}
                    </td>
                  ))}
                  <td className="text-center px-4 py-3">
                    <span className={`text-sm font-extrabold tabular-nums ${gradeColor(avg)}`}>{avg}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
