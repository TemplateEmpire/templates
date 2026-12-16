import type { Metadata } from "next";
import { courses, teamMembers } from "@/lib/mock-data";
import { CourseCard } from "@/components/dashboard/course-card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { alternates: { canonical: "/portal/" }, title: "My Courses" };

const learner = teamMembers[0];
const inProgress = courses.filter((c) => c.progress > 0 && c.progress < 100);
const completed = courses.filter((c) => c.progress === 100);
const available = courses.filter((c) => c.progress === 0);

export default function PortalCoursesPage() {
  return (
    <div>
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-(--text-primary)">
          Welcome back, {learner.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          You&apos;re on a <span className="font-semibold text-(--brand-xp)">{learner.streak}-day</span> streak.
          Keep it up!
        </p>
      </div>

      {/* Resume learning */}
      {inProgress.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-(--text-primary)">Continue learning</h2>
            <Badge variant="emerald">{inProgress.length} in progress</Badge>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {inProgress.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        </section>
      )}

      {/* Completed */}
      {completed.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-(--text-primary)">Completed</h2>
            <Badge variant="active">{completed.length} done</Badge>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {completed.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        </section>
      )}

      {/* Available */}
      {available.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-(--text-primary)">Recommended for you</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {available.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
