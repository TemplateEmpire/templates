/* DEMO_CONTENT
 * Reviews dashboard — aggregated Google · TripAdvisor · Yelp with reply.
 * Replace with your real review-platform integrations.
 */
import type { Metadata } from "next";
import { ReviewAggregator } from "@/components/dashboard/ReviewAggregator";

export const metadata: Metadata = {
  title: "Reviews"
};

export default function ReviewsPage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)"><span aria-hidden="true" className="inline-block h-px w-6 bg-(--brand-accent)" />
          Insights · Reviews
        </p>
        <h1 className="font-display tracking-tight" style={{ fontSize: "clamp(1.85rem, 1.5vw + 1rem, 2.4rem)", fontWeight: 400, lineHeight: "1.1" }}>Reviews inbox</h1>
        <p className="max-w-2xl mt-1 font-display italic text-(--text-secondary) leading-relaxed" style={{ fontSize: "1rem" }}>
          One inbox across Google, TripAdvisor, and Yelp. Sentiment is auto-tagged so you can
          prioritise responses and spot service gaps before the next service.
        </p>
      </header>

      <ReviewAggregator />
    </div>
  );
}
