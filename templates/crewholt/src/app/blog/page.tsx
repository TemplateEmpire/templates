import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { PageEntrance } from "@/components/ui/page-entrance";
import { blogPosts } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Practical guides and insights on HR strategy, team building, performance management, and people operations.",
};

export default function BlogPage() {
  return (
    <SiteShell>
      <div className="pt-28 pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          {/* Header */}
          <PageEntrance className="mb-14">
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-4)" }}
            >
              People Operations Blog
            </h1>
            <p className="mt-3 text-(--text-secondary)" style={{ fontSize: "var(--step-0)" }}>
              Practical guides from the Crewholt team and guest HR leaders.
            </p>
          </PageEntrance>

          {/* Featured post */}
          {blogPosts[0] && (
            <article className="panel mb-10 overflow-hidden" aria-labelledby="featured-post-title">
              <div
                className="h-40 w-full"
                style={{
                  background:
                    "linear-gradient(135deg, var(--brand-rose-muted) 0%, var(--brand-coral-muted) 100%)",
                }}
                aria-hidden="true"
              />
              <div className="p-7">
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="rose">{blogPosts[0].tags[0]}</Badge>
                  <span className="text-xs text-(--text-tertiary)">{blogPosts[0].readTime} min read</span>
                </div>
                <h2
                  id="featured-post-title"
                  className="font-bold text-(--text-primary) leading-tight mb-2"
                  style={{ fontSize: "var(--step-2)" }}
                >
                  {blogPosts[0].title}
                </h2>
                <p className="text-(--text-secondary) text-sm leading-relaxed mb-4">
                  {blogPosts[0].excerpt}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-(--text-tertiary)">
                    By {blogPosts[0].author} · {blogPosts[0].date}
                  </span>
                  <Link
                    href="/blog/"
                    className="flex items-center gap-1 text-sm font-medium text-(--brand-rose) underline underline-offset-4"
                    aria-label={`Read more: ${blogPosts[0].title}`}
                  >
                    Read more <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          )}

          {/* Post grid */}
          <ScrollReveal staggerClass="sr-post" className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {blogPosts.slice(1).map((post) => (
              <article key={post.slug} className="sr-post panel hover:border-(--border-hover) hover:shadow-sm transition-all cursor-pointer p-5" style={{ opacity: 0 }}>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="default">{post.tags[0]}</Badge>
                  <span className="text-xs text-(--text-tertiary)">{post.readTime} min read</span>
                </div>
                <h2 className="font-semibold text-(--text-primary) text-sm leading-snug mb-1.5">
                  {post.title}
                </h2>
                <p className="text-xs text-(--text-secondary) leading-relaxed line-clamp-3">
                  {post.excerpt}
                </p>
                <p className="mt-3 text-xs text-(--text-tertiary)">
                  {post.author} · {post.date}
                </p>
              </article>
            ))}
          </ScrollReveal>
        </div>
      </div>
    </SiteShell>
  );
}
