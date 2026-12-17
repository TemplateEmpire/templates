import type { Metadata } from "next";
import { Flame, Trophy, BookCheck, Target } from "lucide-react";
import { courses, teamMembers } from "@/lib/mock-data";
import { Progress } from "@/components/ui/progress";

export const metadata: Metadata = { alternates: { canonical: "/portal/progress/" }, title: "My Progress" };

const learner = teamMembers[0];
const totalProgress = Math.round(
  courses.reduce((s, c) => s + c.progress, 0) / courses.length,
);

const streakDays = Array.from({ length: 28 }, (_, i) => ({
  day: i + 1,
  active: Math.random() > (i < learner.streak ? 0.15 : 0.7),
}));

export default function ProgressPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-(--text-primary) mb-6">My Progress</h1>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-8">
        {[
          { icon: Trophy, label: "Total XP", value: learner.xp.toLocaleString("en-US"), color: "text-(--brand-xp)" },
          { icon: Flame, label: "Day streak", value: String(learner.streak), color: "text-(--brand-xp)" },
          { icon: BookCheck, label: "Courses done", value: String(learner.completedCourses), color: "text-(--brand-accent-text)" },
          { icon: Target, label: "Overall progress", value: `${totalProgress}%`, color: "text-(--brand-blue)" },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="panel p-4">
            <div className="flex items-center gap-2 mb-2">
              <Icon className={`h-4 w-4 ${color}`} aria-hidden />
              <span className="text-xs text-(--text-tertiary)">{label}</span>
            </div>
            <p className="text-2xl font-extrabold text-(--text-primary) tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      {/* Streak calendar */}
      <section className="panel p-5 mb-8">
        <h2 className="text-sm font-semibold text-(--text-primary) mb-4">Learning streak: last 28 days</h2>
        <div className="grid grid-cols-7 gap-2">
          {streakDays.map((d) => (
            <div
              key={d.day}
              className={`h-8 rounded-md flex items-center justify-center text-[10px] font-medium ${
                d.active
                  ? "bg-(--brand-indigo) text-white"
                  : "bg-(--bg-elevated) text-(--text-tertiary)"
              }`}
            >
              {d.day}
            </div>
          ))}
        </div>
      </section>

      {/* Course progress */}
      <section className="panel p-5">
        <h2 className="text-sm font-semibold text-(--text-primary) mb-4">Course progress</h2>
        <div className="space-y-4">
          {courses.map((course) => (
            <div key={course.id}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-(--text-primary)">{course.title}</span>
                <span className="text-xs font-semibold text-(--brand-accent-text) tabular-nums">{course.progress}%</span>
              </div>
              <Progress value={course.progress} variant="emerald" size="sm" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
