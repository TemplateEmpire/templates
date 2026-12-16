/*
 * Journal preview.
 * Three most-recent posts. Lightweight card — no imagery required.
 *
 * Entry animations use <RevealOnScroll> for adaptive desktop whileInView /
 * mobile CSS keyframe. Per-card stagger preserved via `delayMs`. The
 * `<li>` retains semantic list membership; the RevealOnScroll wrapper
 * sits inside each `<li>` and carries the visual styling.
 * Server Component — <RevealOnScroll> self-bounds the client tree.
 */

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { BLOG_POSTS } from "@/lib/site";

const recentPosts = BLOG_POSTS.slice(0, 3);

export function JournalPreview() {
  return (
    <section
      className="py-[var(--spacing-section)] bg-[var(--bg-base)] border-t border-[var(--border-subtle)]"
      aria-labelledby="journal-preview-heading"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        {/* Header */}
        <div className="flex items-center md:items-end justify-center md:justify-between mb-14 flex-wrap gap-4 text-center md:text-left">
          <div className="flex flex-col gap-3 items-center md:items-start">
            <RevealOnScroll variant="fade-up">
              <span
                className="text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium uppercase"
                style={{ letterSpacing: "var(--tracking-label)" }}
              >
                Journal
              </span>
            </RevealOnScroll>
            <RevealOnScroll variant="fade-up" delayMs={100}>
              <h2
                id="journal-preview-heading"
                className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)]"
                style={{
                  fontSize: "var(--fs-3xl)",
                  lineHeight: 0.95,
                  letterSpacing: "var(--tracking-display)",
                }}
              >
                Recent thinking.
              </h2>
            </RevealOnScroll>
          </div>
          <RevealOnScroll variant="fade-up" delayMs={200}>
            <Link
              href="/blog/"
              className="inline-flex items-center gap-2 text-[var(--accent-text)] hover:text-[var(--accent)] transition-colors text-[length:var(--fs-sm)] font-medium"
            >
              All posts
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </RevealOnScroll>
        </div>

        {/* Posts */}
        <ul
          className="grid grid-cols-1 md:grid-cols-3 gap-0 md:gap-8 border-t border-[var(--border-subtle)] md:border-t-0"
        >
          {recentPosts.map((post, i) => (
            <li key={post.slug}>
              <RevealOnScroll
                variant="fade-up"
                delayMs={300 + i * 100}
                className="border-b md:border-b-0 md:border-t border-[var(--border-subtle)] py-8"
              >
                <Link
                  href={`/blog/${post.slug}/`}
                  className="group flex flex-col gap-4 h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] rounded-sm"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] uppercase"
                      style={{ letterSpacing: "var(--tracking-label)" }}
                    >
                      {post.category}
                    </span>
                    <ArrowUpRight
                      size={14}
                      className="text-[var(--text-tertiary)] group-hover:text-[var(--accent)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all"
                      aria-hidden="true"
                    />
                  </div>
                  <h3
                    className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors"
                    style={{
                      fontSize: "var(--fs-lg)",
                      lineHeight: 1.15,
                      letterSpacing: "var(--tracking-heading)",
                    }}
                  >
                    {post.title}
                  </h3>
                  <p className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                  <div className="mt-auto flex items-center gap-3 text-[var(--text-tertiary)] text-[length:var(--fs-xs)]">
                    <span>{post.author}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readMinutes} min read</span>
                  </div>
                </Link>
              </RevealOnScroll>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
