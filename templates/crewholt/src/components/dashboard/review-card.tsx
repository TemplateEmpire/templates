"use client";

import { useRef, useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { employees } from "@/lib/mock-data";
import type { PerformanceReview } from "@/lib/mock-data";

interface ReviewCardProps {
  review: PerformanceReview;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const emp = employees.find((e) => e.id === review.employeeId);
  const cardRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (!emp) return null;

  const avg =
    review.competencies.reduce((s: number, c) => s + c.score, 0) /
    review.competencies.length;

  return (
    <div ref={cardRef} className="panel p-5">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Avatar name={emp.name} color={emp.avatarColor} size="md" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-(--text-primary) truncate">
            {emp.name}
          </p>
          <p className="text-xs text-(--text-tertiary)">{emp.role}</p>
        </div>
        <div className="text-right shrink-0">
          <p
            className="font-bold text-(--text-primary)"
            style={{ fontSize: "var(--step-2)" }}
          >
            {avg.toFixed(1)}
          </p>
          <p className="text-[10px] text-(--text-tertiary)">avg score</p>
        </div>
      </div>

      {/* Competency bars — animated on scroll into view */}
      <ul className="space-y-2.5" aria-label="Competency scores">
        {review.competencies.map((comp, i) => {
          const score = comp.score;
          const pct = (score / 5) * 100;
          return (
            <li key={comp.name}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-(--text-secondary)">{comp.name}</span>
                <span
                  className="text-xs font-medium text-(--text-primary)"
                  aria-label={`${score} out of 5`}
                >
                  {score}/5
                </span>
              </div>
              <div
                className="h-1.5 rounded-full bg-(--bg-elevated) overflow-hidden"
                role="progressbar"
                aria-label={`${pct}% complete`}
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-(--brand-rose) bar-animate"
                  style={{
                    width: visible ? `${pct}%` : "0%",
                    animationDelay: visible ? `${i * 120}ms` : "0ms",
                    transition: visible ? undefined : "none",
                  }}
                />
              </div>
            </li>
          );
        })}
      </ul>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-(--border-default) flex items-center gap-2">
        <Badge variant={review.status === "complete" ? "active" : "pending"} className="capitalize">
          {review.status}
        </Badge>
        {review.reviewer && (
          <span className="text-xs text-(--text-tertiary) ml-auto">
            Reviewed by {review.reviewer}
          </span>
        )}
      </div>
    </div>
  );
}
