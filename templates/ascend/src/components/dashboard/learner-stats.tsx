import { Flame, BookCheck, Trophy } from "lucide-react";
import type { TeamMember } from "@/lib/mock-data";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface LearnerStatsProps {
  member: TeamMember;
  className?: string;
}

const XP_PER_LEVEL = 1000;

export function LearnerStats({ member, className }: LearnerStatsProps) {
  const currentLevel = Math.floor(member.xp / XP_PER_LEVEL) + 1;
  const xpIntoLevel = member.xp % XP_PER_LEVEL;
  const progressToNext = Math.round((xpIntoLevel / XP_PER_LEVEL) * 100);

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {/* XP Level */}
      <div className="panel p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-(--brand-xp)" aria-hidden />
            <span className="text-xs font-semibold text-(--text-primary)">
              Level {currentLevel}
            </span>
          </div>
          <span className="text-xs text-(--text-tertiary)">
            {member.xp.toLocaleString("en-US")} XP
          </span>
        </div>
        <Progress
          value={progressToNext}
          variant="xp"
          size="md"
          label={`${XP_PER_LEVEL - xpIntoLevel} XP to Level ${currentLevel + 1}`}
          showValue
        />
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="panel p-4 text-center">
          <div className="flex justify-center mb-1">
            <Flame className="h-5 w-5 text-(--brand-xp)" aria-hidden />
          </div>
          <p className="text-2xl font-extrabold text-(--text-primary) tabular-nums">
            {member.streak}
          </p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Day streak</p>
        </div>

        <div className="panel p-4 text-center">
          <div className="flex justify-center mb-1">
            <BookCheck className="h-5 w-5 text-(--brand-accent-text)" aria-hidden />
          </div>
          <p className="text-2xl font-extrabold text-(--text-primary) tabular-nums">
            {member.completedCourses}
          </p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Completed</p>
        </div>
      </div>
    </div>
  );
}
