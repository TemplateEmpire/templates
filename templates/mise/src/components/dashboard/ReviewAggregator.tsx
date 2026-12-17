"use client";

import { useState } from "react";
import { Star, Flag, Share2, MessageCircle } from "lucide-react";
import { REVIEWS, type Review, type ReviewSource } from "@/lib/dashboard-data";

const SOURCES: ReviewSource[] = ["Google", "TripAdvisor", "Yelp"];

/** Aggregate counts and average per source. */
function aggregateBySource(reviews: Review[]) {
  return SOURCES.map((src) => {
    const items = reviews.filter((r) => r.source === src);
    const avg = items.length === 0 ? 0 : items.reduce((sum, r) => sum + r.rating, 0) / items.length;
    return { source: src, count: items.length, avg };
  });
}

const SENTIMENT_HUE: Record<Review["sentiment"], "success" | "info" | "error"> = {
  positive: "success",
  neutral: "info",
  negative: "error",
};

/**
 * ReviewAggregator — per-source breakdown + chronological list with reply.
 *
 * The card surfaces:
 *  - a star average per source (Google / TripAdvisor / Yelp)
 *  - sentiment-tagged review cards
 *  - a textarea reply composer (UI shell — developer wires their own POST)
 */
export function ReviewAggregator() {
  const [activeSource, setActiveSource] = useState<ReviewSource | "All">("All");
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({});

  const aggregates = aggregateBySource(REVIEWS);
  const overallAvg = REVIEWS.reduce((sum, r) => sum + r.rating, 0) / REVIEWS.length;

  const filtered =
    activeSource === "All" ? REVIEWS : REVIEWS.filter((r) => r.source === activeSource);

  return (
    <div className="space-y-5">
      {/* Top-level breakdown */}
      <div className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6">
        <div className="grid gap-5 md:grid-cols-[auto_1fr]">
          <div className="text-center md:border-r md:border-white/8 md:pr-6">
            <p className="text-xs uppercase tracking-wider text-(--text-tertiary)">All sources</p>
            <p
              className="font-display font-normal leading-none"
              style={{ fontSize: "clamp(2.5rem, 4vw + 0.5rem, 3.5rem)", color: "var(--brand-accent-text)" }}
            >
              {overallAvg.toFixed(1)}
            </p>
            <div className="mt-1 flex items-center justify-center gap-0.5" role="img" aria-label={`Average rating ${overallAvg.toFixed(1)} of 5`}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className="h-3.5 w-3.5"
                  style={{
                    color: i <= Math.round(overallAvg) ? "var(--brand-accent)" : "var(--border-primary)",
                    fill: i <= Math.round(overallAvg) ? "var(--brand-accent)" : "transparent",
                  }}
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="mt-2 text-xs text-(--text-tertiary)">{REVIEWS.length} reviews · last 30 days</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {aggregates.map((a) => (
              <button
                key={a.source}
                type="button"
                onClick={() => setActiveSource(activeSource === a.source ? "All" : a.source)}
                aria-pressed={activeSource === a.source}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                  activeSource === a.source
                    ? "border-(--brand-accent)/40 bg-(--brand-accent)/5"
                    : "border-white/8 bg-(--bg-elevated) hover:border-white/15"
                }`}
              >
                <p className="text-xs uppercase tracking-wider text-(--text-tertiary)">{a.source}</p>
                <p className="mt-1 text-lg font-semibold text-(--text-primary)">
                  {a.avg.toFixed(1)}
                  <span className="ml-1 text-xs font-normal text-(--text-tertiary)">/5</span>
                </p>
                <p className="mt-0.5 text-[11px] text-(--text-tertiary)">{a.count} reviews</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap items-center gap-2">
        {(["All", ...SOURCES] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setActiveSource(s)}
            aria-pressed={activeSource === s}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              activeSource === s
                ? "border-(--brand-accent) bg-(--brand-accent)/10 text-(--brand-accent-text)"
                : "border-white/10 bg-(--bg-surface) text-(--text-secondary) hover:border-white/20"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Reviews list */}
      <div className="flex flex-col gap-3">
        {filtered.map((r) => {
          const sev = SENTIMENT_HUE[r.sentiment];
          return (
            <article
              key={r.id}
              className="rounded-2xl border border-white/8 bg-(--bg-surface) p-5"
              aria-label={`${r.rating}-star review from ${r.reviewer} on ${r.source}`}
            >
              <header className="mb-3 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-(--text-primary)">{r.reviewer}</p>
                    <span
                      className="rounded-full border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                      style={{
                        color: "var(--brand-accent-text)",
                        background: "color-mix(in oklch, var(--brand-accent) 8%, transparent)",
                        borderColor: "color-mix(in oklch, var(--brand-accent) 25%, transparent)",
                      }}
                    >
                      {r.source}
                    </span>
                    <span
                      className="rounded-full border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                      style={{
                        color: `var(--severity-${sev})`,
                        background: `color-mix(in srgb, var(--severity-${sev}) 10%, transparent)`,
                        borderColor: `color-mix(in srgb, var(--severity-${sev}) 25%, transparent)`,
                      }}
                    >
                      {r.sentiment}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="flex" role="img" aria-label={`${r.rating} of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className="h-3 w-3"
                          style={{
                            color: i <= r.rating ? "var(--brand-accent)" : "var(--border-primary)",
                            fill: i <= r.rating ? "var(--brand-accent)" : "transparent",
                          }}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-(--text-tertiary)">{r.date}</span>
                    {r.responded && (
                      <span className="text-[11px]" style={{ color: "var(--severity-success)" }}>
                        · responded
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <IconButton label="Flag review" Icon={Flag} />
                  <IconButton label="Share" Icon={Share2} />
                </div>
              </header>

              <p className="mb-4 text-sm text-(--text-secondary) leading-relaxed">{r.comment}</p>

              {/* Reply composer (UI shell) */}
              <details className="rounded-xl border border-white/8 bg-(--bg-elevated)">
                <summary className="flex cursor-pointer items-center gap-2 px-4 py-2.5 text-xs font-medium text-(--text-secondary)">
                  <MessageCircle className="h-3.5 w-3.5" />
                  {r.responded ? "Edit reply" : "Compose reply"}
                </summary>
                <div className="border-t border-white/8 p-3">
                  <label htmlFor={`reply-${r.id}`} className="sr-only">
                    Reply to {r.reviewer}
                  </label>
                  <textarea
                    id={`reply-${r.id}`}
                    rows={3}
                    placeholder={`Thank ${r.reviewer.split(" ")[0]} for the feedback…`}
                    value={replyDraft[r.id] ?? ""}
                    onChange={(e) => setReplyDraft({ ...replyDraft, [r.id]: e.target.value })}
                    className="w-full resize-none rounded-lg border border-white/10 bg-(--bg-deep) px-3 py-2 text-xs text-(--text-primary) placeholder:text-(--text-tertiary)"
                  />
                  <div className="mt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-(--text-secondary) hover:border-white/30"
                    >
                      Save draft
                    </button>
                    <button
                      type="button"
                      className="rounded-lg bg-(--brand-accent) px-3 py-1.5 text-xs font-semibold text-(--color-primary-foreground) hover:bg-(--brand-accent-hover)"
                    >
                      Post reply
                    </button>
                  </div>
                </div>
              </details>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function IconButton({ label, Icon }: { label: string; Icon: typeof Flag }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="flex h-8 w-8 items-center justify-center rounded-lg text-(--text-tertiary) transition-colors hover:bg-white/5 hover:text-(--text-primary)"
    >
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
}
