import type { Metadata } from "next";
import { FileCheck, Clock, Users, TrendingUp } from "lucide-react";
import { assessments } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export const metadata: Metadata = { title: "Assessments" };

const typeLabel: Record<string, string> = {
  quiz: "Quiz",
  exam: "Exam",
  project: "Project",
  "peer-review": "Peer Review",
};

const typeBadge: Record<string, "emerald" | "blue" | "xp" | "pending"> = {
  quiz: "emerald",
  exam: "blue",
  project: "xp",
  "peer-review": "pending",
};

export default function AssessmentsPage() {
  const totalSubmissions = assessments.reduce((s, a) => s + a.submissions, 0);
  const avgPassRate = Math.round(assessments.reduce((s, a) => s + a.passRate, 0) / assessments.length);

  return (
    <div className="p-6 lg:p-8 max-w-[1200px]">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-(--text-primary)">Assessments</h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Manage quizzes, exams, projects, and peer reviews across all courses.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-6">
        <div className="panel p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <FileCheck className="h-3.5 w-3.5 text-(--text-tertiary)" aria-hidden />
            <span className="text-xs text-(--text-tertiary)">Assessments</span>
          </div>
          <p className="text-xl font-bold text-(--text-primary)">{assessments.length}</p>
        </div>
        <div className="panel p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <Users className="h-3.5 w-3.5 text-(--text-tertiary)" aria-hidden />
            <span className="text-xs text-(--text-tertiary)">Submissions</span>
          </div>
          <p className="text-xl font-bold text-(--text-primary)">{totalSubmissions.toLocaleString("en-US")}</p>
        </div>
        <div className="panel p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <TrendingUp className="h-3.5 w-3.5 text-(--text-tertiary)" aria-hidden />
            <span className="text-xs text-(--text-tertiary)">Avg pass rate</span>
          </div>
          <p className="text-xl font-bold text-(--brand-accent-text)">{avgPassRate}%</p>
        </div>
        <div className="panel p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <Clock className="h-3.5 w-3.5 text-(--text-tertiary)" aria-hidden />
            <span className="text-xs text-(--text-tertiary)">Avg score</span>
          </div>
          <p className="text-xl font-bold text-(--brand-blue)">
            {Math.round(assessments.reduce((s, a) => s + a.avgScore, 0) / assessments.length)}%
          </p>
        </div>
      </div>

      {/* Assessment cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {assessments.map((a) => (
          <div key={a.id} className="panel p-5">
            <div className="flex items-start justify-between gap-2 mb-3">
              <Badge variant={typeBadge[a.type]} className="text-[10px]">{typeLabel[a.type]}</Badge>
              <span className="text-[10px] text-(--text-tertiary)">Due {a.dueDate}</span>
            </div>
            <h3 className="text-sm font-semibold text-(--text-primary) mb-1 line-clamp-2">{a.title}</h3>
            <p className="text-xs text-(--text-tertiary) mb-4">{a.courseName} &middot; {a.questions} questions</p>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-[10px] mb-1">
                  <span className="text-(--text-tertiary)">Avg score</span>
                  <span className="font-semibold text-(--text-primary)">{a.avgScore}%</span>
                </div>
                <Progress value={a.avgScore} variant="emerald" size="sm" />
              </div>
              <div>
                <div className="flex justify-between text-[10px] mb-1">
                  <span className="text-(--text-tertiary)">Pass rate</span>
                  <span className="font-semibold text-(--text-primary)">{a.passRate}%</span>
                </div>
                <Progress value={a.passRate} variant="emerald" size="sm" />
              </div>
            </div>

            <p className="mt-3 text-[10px] text-(--text-tertiary)">
              {a.submissions.toLocaleString("en-US")} submissions
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
