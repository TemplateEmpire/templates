import type { Metadata } from "next";
import { Search, SlidersHorizontal } from "lucide-react";
import { courses } from "@/lib/mock-data";
import { CourseCard } from "@/components/dashboard/course-card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Course Catalogue" };

const categories = ["All", "Technical", "Leadership", "Communication", "Design", "Data", "Product"];
const levels = ["All Levels", "Beginner", "Intermediate", "Advanced", "Expert"];

export default function CatalogPage() {
  return (
    <div className="p-6 lg:p-8 max-w-[1200px]">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-(--text-primary)">Course Catalogue</h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Browse {courses.length} courses across {categories.length - 1} categories.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--text-tertiary)" aria-hidden />
          <input
            type="search"
            aria-label="Search courses"
            placeholder="Search courses..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-(--border-default) bg-(--bg-surface) text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-indigo) focus:outline-none focus:ring-2 focus:ring-(--brand-indigo-muted) transition-colors"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-(--border-default) bg-(--bg-surface) text-sm text-(--text-secondary) hover:bg-(--bg-elevated) transition-colors">
          <SlidersHorizontal className="h-4 w-4" aria-hidden />
          Filters
        </button>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2 mb-4">
        {categories.map((cat, i) => (
          <Badge key={cat} variant={i === 0 ? "emerald" : "default"} className="cursor-pointer">
            {cat}
          </Badge>
        ))}
      </div>

      {/* Level pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        {levels.map((level, i) => (
          <Badge key={level} variant={i === 0 ? "blue" : "default"} className="cursor-pointer text-[10px]">
            {level}
          </Badge>
        ))}
      </div>

      {/* Course grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </div>
  );
}
