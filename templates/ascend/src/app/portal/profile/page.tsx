import type { Metadata } from "next";
import { teamMembers, skills } from "@/lib/mock-data";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export const metadata: Metadata = { alternates: { canonical: "/portal/profile/" }, title: "My Profile" };

const learner = teamMembers[0];

const levelLabel: Record<string, string> = {
  none: "Not started",
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
};

const levelPct: Record<string, number> = {
  none: 0,
  beginner: 25,
  intermediate: 50,
  advanced: 75,
  expert: 100,
};

export default function ProfilePage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-(--text-primary) mb-6">My Profile</h1>

      {/* Profile card */}
      <div className="panel p-6 mb-6">
        <div className="flex items-start gap-4 mb-6">
          <Avatar name={learner.name} initials={learner.initials} color={learner.avatarColor} size="lg" />
          <div>
            <p className="text-lg font-bold text-(--text-primary)">{learner.name}</p>
            <p className="text-sm text-(--text-secondary)">{learner.role}</p>
            <p className="text-xs text-(--text-tertiary)">{learner.department} department</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center panel-filled p-3">
            <p className="text-xl font-extrabold text-(--brand-xp)">{learner.xp.toLocaleString("en-US")}</p>
            <p className="text-[10px] text-(--text-tertiary)">Total XP</p>
          </div>
          <div className="text-center panel-filled p-3">
            <p className="text-xl font-extrabold text-(--brand-accent-text)">{learner.completedCourses}</p>
            <p className="text-[10px] text-(--text-tertiary)">Courses done</p>
          </div>
          <div className="text-center panel-filled p-3">
            <p className="text-xl font-extrabold text-(--brand-blue)">{learner.streak}d</p>
            <p className="text-[10px] text-(--text-tertiary)">Streak</p>
          </div>
        </div>

        <Button variant="outline" size="sm">Edit profile</Button>
      </div>

      {/* Skills */}
      <div className="panel p-6">
        <h2 className="text-sm font-semibold text-(--text-primary) mb-4">My Skills</h2>
        <div className="space-y-4">
          {learner.skills.map((entry) => {
            const skill = skills.find((s) => s.id === entry.skillId);
            if (!skill) return null;
            return (
              <div key={entry.skillId}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-(--text-primary)">{skill.name}</span>
                  <Badge
                    variant={entry.level as "none" | "beginner" | "intermediate" | "advanced" | "expert"}
                    className="text-[9px]"
                  >
                    {levelLabel[entry.level]}
                  </Badge>
                </div>
                <Progress value={levelPct[entry.level]} variant="emerald" size="sm" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
