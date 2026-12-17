import { TrendingUp } from "lucide-react";
import { teamMembers } from "@/lib/mock-data";
import { Progress } from "@/components/ui/progress";
import { Avatar } from "@/components/ui/avatar";

export function TeamAnalytics() {
  // Compute completion by department
  const deptMap = new Map<string, { total: number; completed: number }>();
  for (const m of teamMembers) {
    const existing = deptMap.get(m.department) ?? { total: 0, completed: 0 };
    deptMap.set(m.department, {
      total: existing.total + 1,
      completed: existing.completed + m.completedCourses,
    });
  }

  const deptStats = Array.from(deptMap.entries())
    .map(([dept, data]) => ({
      dept,
      avg: Math.round((data.completed / data.total) * 10),
    }))
    .sort((a, b) => b.avg - a.avg);

  // Top learner by XP
  const topLearner = [...teamMembers].sort((a, b) => b.xp - a.xp)[0];

  // Total unique skills covered across team
  const coveredSkillIds = new Set(
    teamMembers.flatMap((m) =>
      m.skills.filter((s) => s.level !== "none").map((s) => s.skillId),
    ),
  );

  return (
    <div className="space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="panel p-4 text-center">
          <p className="text-2xl font-extrabold text-(--text-primary)">
            {teamMembers.length}
          </p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Learners</p>
        </div>
        <div className="panel p-4 text-center">
          <p className="text-2xl font-extrabold text-(--brand-accent-text)">
            {coveredSkillIds.size}
          </p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Skills covered</p>
        </div>
        <div className="panel p-4 text-center">
          <p className="text-2xl font-extrabold text-(--text-primary)">
            {teamMembers.reduce((s, m) => s + m.completedCourses, 0)}
          </p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Completions</p>
        </div>
      </div>

      {/* Dept completion bars */}
      <div className="panel p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-4 w-4 text-(--brand-accent-text)" aria-hidden />
          <h3 className="text-sm font-semibold text-(--text-primary)">
            Completions by department
          </h3>
        </div>
        <div className="space-y-3">
          {deptStats.map(({ dept, avg }) => (
            <Progress
              key={dept}
              value={Math.min(avg * 10, 100)}
              label={dept}
              showValue
              variant="emerald"
              size="sm"
            />
          ))}
        </div>
      </div>

      {/* Top learner */}
      <div className="panel p-5">
        <h3 className="text-sm font-semibold text-(--text-primary) mb-3">
          Top learner this month
        </h3>
        <div className="flex items-center gap-3">
          <Avatar
            name={topLearner.name}
            initials={topLearner.initials}
            color={topLearner.avatarColor}
            size="lg"
          />
          <div>
            <p className="text-sm font-semibold text-(--text-primary)">
              {topLearner.name}
            </p>
            <p className="text-xs text-(--text-tertiary)">
              {topLearner.role} · {topLearner.department}
            </p>
            <p className="text-xs text-(--brand-xp) font-semibold mt-0.5">
              {topLearner.xp.toLocaleString("en-US")} XP · {topLearner.streak}-day streak
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
