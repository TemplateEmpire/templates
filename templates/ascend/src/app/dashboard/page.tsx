import type { Metadata } from "next";
import Link from "next/link";
import { Flame, Trophy, BookCheck, Target, ArrowRight } from "lucide-react";
import { courses, teamMembers } from "@/lib/mock-data";
import { CourseCard } from "@/components/dashboard/course-card";
import { LearnerStats } from "@/components/dashboard/learner-stats";
import { Badge } from "@/components/ui/badge";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";

export const metadata: Metadata = { title: "Overview" };

const activeLearner = teamMembers[0];
const inProgress = courses.filter((c) => c.progress > 0 && c.progress < 100);
const recommended = courses.filter((c) => c.progress === 0).slice(0, 3);

export default function DashboardPage() {
  return (
    <div className="p-6 lg:p-8 max-w-[1200px]">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-(--text-primary)">
          Good morning, {activeLearner.name.split(" ")[0]} 👋
        </h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          You&apos;re on a{" "}
          <span className="font-semibold text-(--brand-xp)">
            {activeLearner.streak}-day
          </span>{" "}
          learning streak. Keep it up!
        </p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-8">
        {[
          {
            icon: Trophy,
            label: "XP this month",
            value: "1,240",
            color: "text-(--brand-xp)",
          },
          {
            icon: Flame,
            label: "Day streak",
            value: String(activeLearner.streak),
            color: "text-(--brand-xp)",
          },
          {
            icon: BookCheck,
            label: "Courses done",
            value: String(activeLearner.completedCourses),
            color: "text-(--brand-accent-text)",
          },
          {
            icon: Target,
            label: "Skills levelled",
            value: String(activeLearner.skills.filter((s) => s.level !== "none").length),
            color: "text-(--brand-blue)",
          },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="panel p-4">
            <div className="flex items-center gap-2 mb-2">
              <Icon className={`h-4 w-4 ${color}`} aria-hidden />
              <span className="text-xs text-(--text-tertiary)">{label}</span>
            </div>
            <p className="text-2xl font-extrabold text-(--text-primary) tabular-nums">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        <div className="space-y-8 min-w-0">
          {/* In-progress courses */}
          {inProgress.length > 0 && (
            <section aria-labelledby="in-progress-title">
              <div className="flex items-center justify-between mb-4">
                <h2
                  id="in-progress-title"
                  className="text-base font-semibold text-(--text-primary)"
                >
                  Continue learning
                </h2>
                <Badge variant="blue">{inProgress.length} active</Badge>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {inProgress.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            </section>
          )}

          {/* Recommended */}
          <section aria-labelledby="recommended-title">
            <div className="flex items-center justify-between mb-4">
              <h2
                id="recommended-title"
                className="text-base font-semibold text-(--text-primary)"
              >
                Recommended for you
              </h2>
              <Link
                href="/dashboard/course-builder/"
                className="flex items-center gap-1 text-xs text-(--brand-accent-text) underline underline-offset-2"
              >
                View all <ArrowRight className="h-3 w-3" aria-hidden />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {recommended.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar — learner stats */}
        <aside>
          <h2 className="text-base font-semibold text-(--text-primary) mb-4">
            Your progress
          </h2>
          <LearnerStats member={activeLearner} />
          <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} className="mt-6" />
        </aside>
      </div>
    </div>
  );
}
