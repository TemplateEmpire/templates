import Link from "next/link";
import {
  Clock,
  Users,
  Star,
  BookOpen,
} from "lucide-react";
import type { Course } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface CourseCardProps {
  course: Course;
  className?: string;
}

const levelVariants: Record<
  Course["level"],
  "beginner" | "intermediate" | "advanced" | "expert"
> = {
  beginner: "beginner",
  intermediate: "intermediate",
  advanced: "advanced",
  expert: "expert",
};

export function CourseCard({ course, className }: CourseCardProps) {
  const hours = Math.floor(course.duration / 60);
  const mins = course.duration % 60;
  const durationLabel = hours > 0 ? `${hours}h ${mins > 0 ? `${mins}m` : ""}`.trim() : `${mins}m`;

  return (
    <article
      className={cn(
        "panel hover:shadow-md transition-shadow duration-200 overflow-hidden",
        className,
      )}
    >
      {/* Colour accent bar using course.color */}
      <div
        className="h-1.5 w-full"
        style={{ background: course.color }}
        aria-hidden
      />

      <div className="p-5">
        {/* Category + level */}
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="default" className="text-[10px]">
            {course.category}
          </Badge>
          <Badge variant={levelVariants[course.level]} className="text-[10px]">
            {course.level}
          </Badge>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold text-(--text-primary) mb-1 line-clamp-2 leading-snug">
          {course.title}
        </h3>

        <p className="text-xs text-(--text-tertiary) mb-3 line-clamp-2 leading-relaxed">
          {course.description}
        </p>

        {/* Meta row */}
        <div className="flex items-center gap-3 text-xs text-(--text-tertiary) mb-4">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" aria-hidden />
            {durationLabel}
          </span>
          <span className="flex items-center gap-1">
            <BookOpen className="h-3 w-3" aria-hidden />
            {course.modules} modules
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-3 w-3" aria-hidden />
            {course.enrolled.toLocaleString("en-US")}
          </span>
          <span className="flex items-center gap-1 ml-auto">
            <Star
              className="h-3 w-3 fill-(--brand-xp) text-(--brand-xp)"
              aria-hidden
            />
            {course.rating.toFixed(1)}
          </span>
        </div>

        {/* Progress */}
        {course.progress > 0 && (
          <div className="mb-4">
            <Progress value={course.progress} variant="emerald" size="sm" showValue label="Progress" />
          </div>
        )}

        {/* Author + link */}
        <div className="flex items-center justify-between pt-3 border-t border-(--border-default)">
          <p className="text-xs text-(--text-tertiary) truncate">
            by {course.author}
          </p>
          <Link
            href="/dashboard/"
            className="text-xs font-medium text-(--brand-accent-text) underline underline-offset-2"
          >
            {course.progress > 0 ? "Continue →" : "Start →"}
          </Link>
        </div>
      </div>
    </article>
  );
}
