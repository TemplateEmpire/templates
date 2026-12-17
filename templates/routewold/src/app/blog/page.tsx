import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BLOG_POSTS, SITE } from "@/lib/site";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Blog",
  description: `Logistics insights, supply chain best practices, and ${SITE.name} product updates.`,
};

const CATEGORY_COLORS: Record<string, "blue" | "orange" | "default"> = {
  Operations: "blue",
  Strategy: "default",
  Warehouse: "orange",
};

export default function BlogPage() {
  return (
    <SiteShell>
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          {/* Heading */}
          <div className="mb-12">
            <Badge variant="blue" className="inline-flex mb-4">
              {SITE.name} blog
            </Badge>
            <h1
              className="font-bold text-balance text-[var(--text-primary)] mb-4"
              style={{ fontSize: "var(--fs-4xl)" }}
            >
              Logistics insights
            </h1>
            <p className="text-[var(--text-secondary)]" style={{ fontSize: "var(--fs-lg)" }}>
              Best practices, trends, and product updates for fleet operators and supply chain teams.
            </p>
          </div>

          {/* Featured post */}
          <div className="mb-8 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-8">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <Badge variant={CATEGORY_COLORS[BLOG_POSTS[0].category] ?? "default"}>
                {BLOG_POSTS[0].category}
              </Badge>
              <span className="flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                <Clock className="size-3" aria-hidden="true" />
                {BLOG_POSTS[0].readTime} read
              </span>
              <span className="text-xs font-mono text-[var(--text-tertiary)]">
                {formatDate(BLOG_POSTS[0].date)}
              </span>
            </div>
            <h2
              className="font-bold text-[var(--text-primary)] mb-3 text-balance"
              style={{ fontSize: "var(--fs-2xl)" }}
            >
              {BLOG_POSTS[0].title}
            </h2>
            <p className="text-[var(--text-secondary)] mb-5 text-pretty">
              {BLOG_POSTS[0].excerpt}
            </p>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/blog/${BLOG_POSTS[0].slug}/`}>
                Read article
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          {/* Post list */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BLOG_POSTS.slice(1).map((post) => (
              <article
                key={post.id}
                className="flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 hover:border-[var(--border-default)] transition-colors"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Badge
                    variant={CATEGORY_COLORS[post.category] ?? "default"}
                  >
                    {post.category}
                  </Badge>
                  <span className="flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                    <Clock className="size-3" aria-hidden="true" />
                    {post.readTime}
                  </span>
                </div>
                <h3
                  className="font-semibold text-[var(--text-primary)] mb-2 text-balance flex-1"
                  style={{ fontSize: "var(--fs-base)" }}
                >
                  {post.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] mb-4 line-clamp-3">
                  {post.excerpt}
                </p>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-xs font-mono text-[var(--text-tertiary)]">
                    {formatDate(post.date)}
                  </span>
                  <Link
                    href={`/blog/${post.slug}/`}
                    aria-label={`Read ${post.title}`}
                    className="text-xs text-[var(--accent-text)] underline underline-offset-2 flex items-center gap-1"
                  >
                    Read
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
