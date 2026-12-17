import type { Metadata } from "next";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { onboardingChecklists } from "@/lib/mock-data";

export const metadata: Metadata = { title: "Onboarding" };

const ASSIGNEE_LABEL: Record<string, string> = {
  "new-hire": "New Hire",
  manager: "Manager",
  hr: "HR",
  it: "IT",
};

const ASSIGNEE_VARIANT: Record<string, "default" | "indigo" | "coral" | "active"> = {
  "new-hire": "indigo",
  manager: "coral",
  hr: "active",
  it: "default",
};

export default function OnboardingPage() {
  return (
    <div className="p-6 max-w-5xl">
      <div className="mb-8">
        <h1
          className="font-bold text-(--text-primary)"
          style={{ fontSize: "var(--step-3)" }}
        >
          Onboarding Workflows
        </h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Track new hire onboarding progress and task completion.
        </p>
      </div>

      <div className="space-y-6">
        {onboardingChecklists.map((checklist) => (
          <section
            key={checklist.id}
            className="panel overflow-hidden"
            aria-labelledby={`ob-${checklist.id}`}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-(--border-default) flex items-center gap-3">
              <Avatar
                name={checklist.employeeName}
                color="var(--brand-rose)"
                size="sm"
              />
              <div className="flex-1 min-w-0">
                <h2
                  id={`ob-${checklist.id}`}
                  className="text-sm font-semibold text-(--text-primary)"
                >
                  {checklist.employeeName}
                </h2>
                <p className="text-xs text-(--text-tertiary)">
                  {checklist.role} &middot; {checklist.department} &middot;
                  Starts {checklist.startDate}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-sm font-bold text-(--text-primary)">
                  {checklist.progress}%
                </span>
                <div
                  className="w-20 h-1.5 rounded-full bg-(--bg-elevated) overflow-hidden"
                  role="progressbar"
                  aria-label={`Onboarding ${checklist.progress}% complete`}
                  aria-valuenow={checklist.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-(--brand-rose) transition-all"
                    style={{ width: `${checklist.progress}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Tasks */}
            <ul className="divide-y divide-(--border-default)">
              {checklist.tasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-(--bg-elevated) transition-colors"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded border shrink-0 ${
                      task.completed
                        ? "bg-(--status-active) border-(--status-active) text-(--bg-deep)"
                        : "border-(--border-strong) text-transparent"
                    }`}
                    aria-hidden="true"
                  >
                    {task.completed && (
                      <svg className="h-3 w-3" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="2">
                        <path d="M2.5 6.5 5 9l4.5-6" />
                      </svg>
                    )}
                  </span>
                  <span
                    className={`flex-1 text-sm ${
                      task.completed
                        ? "text-(--text-tertiary) line-through"
                        : "text-(--text-primary)"
                    }`}
                  >
                    {task.title}
                  </span>
                  <Badge variant={ASSIGNEE_VARIANT[task.assignee]} className="text-[10px]">
                    {ASSIGNEE_LABEL[task.assignee]}
                  </Badge>
                  <span className="text-xs text-(--text-tertiary) shrink-0 tabular-nums">
                    Day {task.dueDay >= 0 ? `+${task.dueDay}` : task.dueDay}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
