"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MotionDiv, MotionSection } from "@/lib/motion";
import { smoothFadeUp, smoothStagger, heroSlideUp } from "@/lib/animations/smooth";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SITE_CONFIG } from "@/lib/site-config";

/* DEMO_CONTENT */

const POSTS = [
  {
    slug: "platform-v2-announcement",
    title: `Introducing ${SITE_CONFIG.name} v2: Edge-First APIs`,
    excerpt: "We rebuilt our entire infrastructure from the ground up. Sub-50ms latency across 18 global regions.",
    date: "2025-01-15",
    category: "Product",
    readTime: "5 min read",
  },
  {
    slug: "webhook-reliability",
    title: "Designing for reliable webhook delivery",
    excerpt: "A deep dive into our retry engine, dead letter queues, and the architecture behind reliable event delivery.",
    date: "2025-01-08",
    category: "Engineering",
    readTime: "8 min read",
  },
  {
    slug: "typescript-sdk-v3",
    title: "TypeScript SDK v3: Full Type Inference",
    excerpt: "Zero-config type safety. Every API response is fully typed. No codegen required.",
    date: "2024-12-20",
    category: "Developer Tools",
    readTime: "4 min read",
  },
  {
    slug: "api-design-principles",
    title: "How we think about API design",
    excerpt: "A short essay on the principles we use when shipping new endpoints, versioning resources, and keeping client code stable.",
    date: "2024-12-10",
    category: "Engineering",
    readTime: "3 min read",
  },
  {
    slug: "rate-limiting-done-right",
    title: "Rate Limiting Done Right with Token Buckets",
    excerpt: "Building a fair, predictable rate limiter that doesn't punish bursty workloads.",
    date: "2024-11-28",
    category: "Engineering",
    readTime: "6 min read",
  },
  {
    slug: "cli-v1",
    title: `${SITE_CONFIG.name} CLI: Deploy from Your Terminal`,
    excerpt: "Ship projects, manage API keys, and tail logs from a single command-line tool.",
    date: "2024-11-15",
    category: "Product",
    readTime: "3 min read",
  },
] as const;

/**
 * Format a `YYYY-MM-DD` date string without timezone drift.
 *
 * `new Date("YYYY-MM-DD")` parses as UTC midnight — rendering with a
 * local-timezone formatter then shifts the displayed day for users west
 * of UTC (a post dated 2024-11-15 shows as 2024-11-14 in PST). We
 * construct a local-time `Date` from the parts to avoid the shift, and
 * pass `undefined` as the locale so the user's browser locale is used.
 */
function formatDate(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const local = new Date(y, m - 1, d);
  return local.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function BlogIndexClient() {
  return (
    <>
      <SiteHeader />

      <main id="main-content" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <MotionSection variants={smoothStagger} initial="hidden" animate="visible">
          {/* Header */}
          <MotionDiv variants={heroSlideUp}>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">Blog</h1>
            <p className="mt-3 text-base text-[var(--text-secondary)]">Product updates, engineering deep-dives, and company news.</p>
          </MotionDiv>

          {/* Featured post */}
          <MotionDiv variants={heroSlideUp} className="mt-12">
            <Link
              href={`/blog/${POSTS[0].slug}/`}
              className="group block rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-8 transition-colors hover:border-[var(--brand-accent-muted)]"
            >
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-[var(--brand-accent)]/10 px-2.5 py-0.5 text-xs font-medium text-[var(--brand-accent)]">
                  {POSTS[0].category}
                </span>
                <span className="text-xs text-[var(--text-tertiary)]">{formatDate(POSTS[0].date)}</span>
              </div>
              <h2 className="mt-4 text-2xl font-bold text-[var(--text-primary)]">{POSTS[0].title}</h2>
              <p className="mt-2 max-w-2xl text-base text-[var(--text-secondary)]">{POSTS[0].excerpt}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm text-[var(--brand-accent)]">
                Read more <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </MotionDiv>

          {/* Post list */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {POSTS.slice(1).map((post) => (
              <MotionDiv key={post.slug} variants={smoothFadeUp}>
                <Link
                  href={`/blog/${post.slug}/`}
                  className="group block h-full rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--brand-accent-muted)]"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-[var(--brand-accent)]">{post.category}</span>
                    <span className="text-xs text-[var(--text-tertiary)]">{post.readTime}</span>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">{post.title}</h3>
                  <p className="mt-2 text-sm text-[var(--text-tertiary)]">{post.excerpt}</p>
                  <span className="mt-3 block text-xs text-[var(--text-tertiary)]">{formatDate(post.date)}</span>
                </Link>
              </MotionDiv>
            ))}
          </div>
        </MotionSection>
      </main>

      <SiteFooter />
    </>
  );
}
