import type { Metadata } from "next";
import { ReviewCard } from "@/components/dashboard/review-card";
import { Badge } from "@/components/ui/badge";
import { reviewCycles, performanceReviews } from "@/lib/mock-data";

export const metadata: Metadata = { title: "Performance" };

export default function PerformancePage() {
  return (
    <div className="p-6 max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <h1
          className="font-bold text-(--text-primary)"
          style={{ fontSize: "var(--step-3)" }}
        >
          Performance Reviews
        </h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Track review cycles and individual competency scores.
        </p>
      </div>

      {/* Cycles */}
      <section className="mb-8" aria-labelledby="cycles-heading">
        <h2
          id="cycles-heading"
          className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-3"
        >
          Review Cycles
        </h2>
        <div className="flex flex-col gap-3">
          {reviewCycles.map((cycle) => (
            <div key={cycle.id} className="panel p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-sm font-semibold text-(--text-primary)">
                    {cycle.title}
                  </p>
                  <p className="text-xs text-(--text-tertiary) mt-0.5">
                    {cycle.period}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-(--text-primary)">
                    {cycle.completionRate}%
                  </span>
                  <Badge
                    variant={
                      cycle.status === "complete"
                        ? "active"
                        : cycle.status === "in-progress"
                        ? "pending"
                        : "default"
                    }
                    className="capitalize"
                  >
                    {cycle.status}
                  </Badge>
                </div>
              </div>
              <div
                className="h-2 rounded-full bg-(--bg-elevated) overflow-hidden"
                role="progressbar"
                aria-valuenow={cycle.completionRate}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${cycle.title}: ${cycle.completionRate}% complete`}
              >
                <div
                  className="h-full rounded-full bg-(--brand-rose) transition-all duration-700"
                  style={{ width: `${cycle.completionRate}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Individual reviews */}
      <section aria-labelledby="reviews-heading">
        <h2
          id="reviews-heading"
          className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-3"
        >
          Latest Reviews
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {performanceReviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      </section>
    </div>
  );
}
