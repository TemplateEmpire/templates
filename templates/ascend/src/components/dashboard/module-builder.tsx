import {
  Video,
  HelpCircle,
  Dumbbell,
  BookOpen,
  Briefcase,
  Clock,
  GripVertical,
} from "lucide-react";
import type { CourseModule } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ModuleBuilderProps {
  modules: CourseModule[];
  className?: string;
}

const typeConfig: Record<
  CourseModule["type"],
  { icon: React.ElementType; label: string; variant: "default" | "blue" | "emerald" | "pending" | "warning" }
> = {
  video: { icon: Video, label: "Video", variant: "blue" },
  quiz: { icon: HelpCircle, label: "Quiz", variant: "warning" },
  exercise: { icon: Dumbbell, label: "Exercise", variant: "emerald" },
  reading: { icon: BookOpen, label: "Reading", variant: "default" },
  project: { icon: Briefcase, label: "Project", variant: "pending" },
};

export function ModuleBuilder({ modules, className }: ModuleBuilderProps) {
  const sorted = [...modules].sort((a, b) => a.order - b.order);

  return (
    <div className={cn("space-y-2", className)}>
      {sorted.map((mod) => {
        const { icon: Icon, label, variant } = typeConfig[mod.type];
        const durationLabel =
          mod.duration >= 60
            ? `${Math.floor(mod.duration / 60)}h ${mod.duration % 60 > 0 ? `${mod.duration % 60}m` : ""}`.trim()
            : `${mod.duration}m`;

        return (
          <div
            key={mod.id}
            className="flex items-center gap-3 rounded-lg border border-(--border-default) bg-(--bg-surface) px-3 py-3 group hover:border-(--brand-indigo-muted) transition-colors"
          >
            {/* Drag handle (visual only) */}
            <GripVertical
              className="h-4 w-4 text-(--text-tertiary) opacity-40 group-hover:opacity-80 shrink-0 cursor-grab"
              aria-hidden
            />

            {/* Icon */}
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-(--bg-elevated)">
              <Icon className="h-4 w-4 text-(--text-secondary)" aria-hidden />
            </span>

            {/* Title + meta */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-(--text-primary) truncate">
                {mod.order}. {mod.title}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <Badge variant={variant} className="text-[9px] px-1.5 py-0">
                  {label}
                </Badge>
                <span className="flex items-center gap-0.5 text-[10px] text-(--text-tertiary)">
                  <Clock className="h-2.5 w-2.5" aria-hidden />
                  {durationLabel}
                </span>
              </div>
            </div>

            {/* Published toggle */}
            <Badge
              variant={mod.published ? "active" : "pending"}
              className="shrink-0 text-[10px]"
            >
              {mod.published ? "Live" : "Draft"}
            </Badge>
          </div>
        );
      })}
    </div>
  );
}
