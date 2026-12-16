import type { Metadata } from "next";
import { Plus, Clock, BookOpen } from "lucide-react";
import { courses, courseModules } from "@/lib/mock-data";
import { ModuleBuilder } from "@/components/dashboard/module-builder";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Course Builder" };

const draftCourse = courses[0];
const published = courseModules.filter((m) => m.published).length;
const totalDuration = courseModules.reduce((s, m) => s + m.duration, 0);
const hours = Math.floor(totalDuration / 60);
const mins = totalDuration % 60;

export default function CourseBuilderPage() {
  return (
    <div className="p-6 lg:p-8 max-w-[900px]">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-(--text-primary)">
              Course Builder
            </h1>
            <p className="mt-1 text-sm text-(--text-secondary)">
              Structuring: <span className="font-medium text-(--text-primary)">{draftCourse.title}</span>
            </p>
          </div>
          <Button size="sm">
            <Plus className="h-3.5 w-3.5 mr-1.5" aria-hidden />
            Add module
          </Button>
        </div>
      </div>

      {/* Meta row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="panel p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <BookOpen className="h-3.5 w-3.5 text-(--text-tertiary)" aria-hidden />
            <span className="text-xs text-(--text-tertiary)">Modules</span>
          </div>
          <p className="text-xl font-bold text-(--text-primary)">{courseModules.length}</p>
        </div>
        <div className="panel p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <Clock className="h-3.5 w-3.5 text-(--text-tertiary)" aria-hidden />
            <span className="text-xs text-(--text-tertiary)">Total duration</span>
          </div>
          <p className="text-xl font-bold text-(--text-primary)">{hours}h {mins > 0 ? `${mins}m` : ""}</p>
        </div>
        <div className="panel p-4">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-xs text-(--text-tertiary)">Published</span>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-xl font-bold text-(--text-primary)">{published}</p>
            <Badge variant="active" className="text-[10px]">/ {courseModules.length}</Badge>
          </div>
        </div>
      </div>

      {/* Course info */}
      <div className="panel p-5 mb-6">
        <div className="flex items-center gap-3 mb-3">
          <div
            className="h-10 w-10 rounded-lg shrink-0"
            style={{ background: draftCourse.color }}
            aria-hidden
          />
          <div>
            <h2 className="text-sm font-semibold text-(--text-primary)">{draftCourse.title}</h2>
            <p className="text-xs text-(--text-tertiary)">{draftCourse.category} · by {draftCourse.author}</p>
          </div>
          <div className="ml-auto flex gap-2">
            <Badge variant="intermediate">{draftCourse.level}</Badge>
            <Badge variant="default">{draftCourse.category}</Badge>
          </div>
        </div>
        <p className="text-sm text-(--text-secondary) leading-relaxed">{draftCourse.description}</p>
      </div>

      {/* Module list */}
      <div className="panel p-5">
        <h2 className="text-sm font-semibold text-(--text-primary) mb-4">
          Module sequence
        </h2>
        <ModuleBuilder modules={courseModules} />
      </div>
    </div>
  );
}
