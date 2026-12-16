/* DEMO_CONTENT
 * Reviews page for Tendholt — Service Business CRM.
 * Replace MOCK_REVIEWS with live review data from your Google/Facebook API.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState } from "react";
import { Star, MessageSquare, Send } from "lucide-react";
import { MOCK_REVIEWS, type ReviewPlatform } from "@/lib/tendholt-mock-data";

const PLATFORM_STYLES: Record<ReviewPlatform, string> = {
  Google: "bg-blue-500/10 text-(--badge-blue) border-blue-500/20",
  Facebook: "bg-indigo-500/10 text-(--badge-blue) border-indigo-500/20",
};

const TOTAL_REVIEWS = MOCK_REVIEWS.length;
const AVG_RATING = (MOCK_REVIEWS.reduce((sum, r) => sum + r.rating, 0) / TOTAL_REVIEWS).toFixed(1);
const DISTRIBUTION = [5, 4, 3, 2, 1].map((stars) => ({
  stars,
  count: MOCK_REVIEWS.filter((r) => r.rating === stars).length,
}));

function StarRow({ rating, size = "sm" }: { rating: number; size?: "sm" | "lg" }) {
  const sz = size === "lg" ? "h-5 w-5" : "h-3.5 w-3.5";
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`} role="img">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} aria-hidden="true" className={`${sz} ${i < rating ? "fill-amber-400 text-amber-400" : "fill-tint/10 text-tint/10"}`} />
      ))}
    </div>
  );
}

export default function ReviewsPage() {
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8">
      <header>
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">Reputation</p>
        <h1 className="text-2xl font-semibold tracking-tight">Reviews</h1>
      </header>

      {/* Summary */}
      <section aria-label="Review summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Average rating */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-tint/8 bg-(--bg-elevated) p-6 text-center lg:col-span-1">
          <p className="font-display text-5xl font-bold text-(--text-primary)">{AVG_RATING}</p>
          <StarRow rating={Math.round(Number(AVG_RATING))} size="lg" />
          <p className="mt-2 text-xs text-(--text-tertiary)">{TOTAL_REVIEWS} reviews across all platforms</p>
        </div>

        {/* Star distribution */}
        <div className="rounded-xl border border-tint/8 bg-(--bg-elevated) p-6 sm:col-span-1 lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold text-(--text-primary)">Rating breakdown</h2>
          <ul className="space-y-2.5">
            {DISTRIBUTION.map(({ stars, count }) => (
              <li key={stars} className="flex items-center gap-3">
                <span className="w-3 shrink-0 text-right text-xs text-(--text-tertiary)">{stars}</span>
                <Star aria-hidden="true" className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                <div className="flex-1 rounded-full bg-tint/8">
                  <div
                    className="h-1.5 rounded-full bg-(--brand-accent) transition-all"
                    style={{ width: TOTAL_REVIEWS > 0 ? `${(count / TOTAL_REVIEWS) * 100}%` : "0%" }}
                    role="progressbar"
                    aria-valuenow={count}
                    aria-valuemax={TOTAL_REVIEWS}
                    aria-label={`${count} five-star reviews`}
                  />
                </div>
                <span className="w-4 shrink-0 text-xs text-(--text-tertiary)">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Reviews list */}
      <section aria-labelledby="reviews-list-heading">
        <h2 id="reviews-list-heading" className="mb-4 text-sm font-semibold text-(--text-primary)">All reviews</h2>
        <ul className="space-y-4">
          {MOCK_REVIEWS.map((review) => (
            <li key={review.id} className="rounded-2xl border border-tint/8 bg-(--bg-elevated) p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--brand-accent)/10 text-xs font-semibold text-(--brand-accent-text)">
                    {review.clientInitials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-(--text-primary)">{review.clientName}</p>
                    <div className="mt-0.5 flex items-center gap-2">
                      <StarRow rating={review.rating} />
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${PLATFORM_STYLES[review.platform]}`}>
                        {review.platform}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="text-xs text-(--text-tertiary)">{review.date}</span>
              </div>

              <blockquote className="mt-3 text-sm leading-relaxed text-(--text-secondary)">
                &ldquo;{review.comment}&rdquo;
              </blockquote>

              {/* Reply section */}
              {review.replied ? (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-[var(--severity-success)]">
                  <MessageSquare aria-hidden="true" className="h-3.5 w-3.5" />
                  Response sent
                </p>
              ) : replyingTo === review.id ? (
                <div className="mt-3 space-y-2">
                  <textarea
                    aria-label={`Reply to ${review.clientName}`}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows={3}
                    placeholder="Write your response..."
                    className="w-full resize-none rounded-xl border border-tint/10 bg-(--bg-surface) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary)"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => { setReplyingTo(null); setReplyText(""); }}
                      className="rounded-xl border border-tint/10 px-4 py-2 text-xs text-(--text-secondary) hover:border-tint/20"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => { setReplyingTo(null); setReplyText(""); }}
                      className="flex items-center gap-1.5 rounded-xl bg-(--brand-accent) px-4 py-2 text-xs font-medium text-(--on-accent) hover:bg-(--brand-accent-hover)"
                    >
                      <Send aria-hidden="true" className="h-3 w-3" />
                      Send reply
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setReplyingTo(review.id)}
                  className="mt-3 flex items-center gap-1.5 text-xs text-(--brand-accent-text) hover:text-(--brand-accent-hover)"
                >
                  <MessageSquare aria-hidden="true" className="h-3.5 w-3.5" />
                  Reply to review
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
