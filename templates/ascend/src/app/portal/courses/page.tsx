import type { Metadata } from "next";
import { courses } from "@/lib/mock-data";
import { CourseCard } from "@/components/dashboard/course-card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { alternates: { canonical: "/portal/courses/" }, title: "Course Catalogue" };

const categories = ["All", "Technical", "Leadership", "Communication", "Design", "Data", "Product"];

export default function PortalCatalogPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-(--text-primary) mb-2">Browse Courses</h1>
      <p className="text-sm text-(--text-secondary) mb-6">
        Explore {courses.length} courses to build new skills and advance your career.
      </p>

      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((cat, i) => (
          <Badge key={cat} variant={i === 0 ? "emerald" : "default"} className="cursor-pointer">
            {cat}
          </Badge>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </div>
  );
}
