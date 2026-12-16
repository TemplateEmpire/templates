import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";
import SiteShell from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { BLOG_POSTS } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Real estate tips, product updates, and market insights from the Leasemoor team.",
};

const ALL_TAGS = Array.from(new Set(BLOG_POSTS.flatMap((p) => p.tags)));

export default function BlogPage() {
  const featured = BLOG_POSTS.find((p) => p.featured);
  const rest = BLOG_POSTS.filter((p) => !p.featured);

  return (
    <SiteShell>
      <div>
        {/* Header */}
        <section
          className="pt-20 pb-14 px-4 border-b text-center"
          style={{ borderColor: "var(--scrim-white-06)" }}
        >
          <div className="mx-auto max-w-2xl">
            <p
              className="text-sm font-semibold uppercase tracking-widest mb-4"
              style={{ color: "var(--brand-accent-text)" }}
            >
              Leasemoor Blog
            </p>
            <h1
              className="font-display text-(length:--step-4) font-bold tracking-tight mb-4"
              style={{ color: "var(--text-primary)" }}
            >
              Insights for modern agents
            </h1>
            <p className="text-base" style={{ color: "var(--text-secondary)" }}>
              Market analysis, platform updates, and practical guides, straight from the team.
            </p>
          </div>
        </section>

        {/* Featured post */}
        {featured && (
          <section className="py-12 px-4 border-b" style={{ borderColor: "var(--scrim-white-06)" }} aria-labelledby="featured-post-heading">
            <div className="mx-auto max-w-3xl">
              <p
                className="text-xs font-semibold uppercase tracking-wider mb-5"
                style={{ color: "var(--brand-accent-text)" }}
              >
                Featured
              </p>
              <Link
                href={`/blog/${featured.slug}/`}
                className="group block rounded-2xl border p-8 transition-colors"
                style={{
                  background: "var(--bg-surface)",
                  borderColor: "var(--brand-accent)",
                  boxShadow: "0 0 32px var(--brand-accent-glow)",
                }}
              >
                <div className="flex flex-wrap gap-2 mb-4">
                  {featured.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <h2
                  id="featured-post-heading"
                  className="font-display text-2xl font-bold mb-3 group-hover:underline underline-offset-4"
                  style={{ color: "var(--text-primary)" }}
                >
                  {featured.title}
                </h2>
                <p className="text-sm leading-relaxed mb-6" style={{ color: "var(--text-secondary)" }}>
                  {featured.excerpt}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}
                      aria-hidden="true"
                    >
                      {featured.authorInitials}
                    </div>
                    <div>
                      <p className="text-xs font-medium" style={{ color: "var(--text-primary)" }}>
                        {featured.author}
                      </p>
                      <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>
                        {featured.date}
                      </p>
                    </div>
                  </div>
                  <span
                    className="text-xs flex items-center gap-1.5 group-hover:gap-2.5 transition-all"
                    style={{ color: "var(--brand-accent-text)" }}
                  >
                    Read article <ArrowRight size={12} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </div>
          </section>
        )}

        {/* Tag filter bar (display only) */}
        <section
          className="py-6 px-4 border-b"
          style={{ borderColor: "var(--scrim-white-06)" }}
          aria-label="Content categories"
        >
          <div className="mx-auto max-w-3xl flex flex-wrap gap-2">
            <Badge variant="default" className="cursor-default">All</Badge>
            {ALL_TAGS.map((tag) => (
              <Badge key={tag} variant="outline" className="cursor-default">
                {tag}
              </Badge>
            ))}
          </div>
        </section>

        {/* Post grid */}
        <section className="py-12 px-4 pb-24" aria-labelledby="posts-heading">
          <div className="mx-auto max-w-3xl">
            <h2 id="posts-heading" className="sr-only">All posts</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {rest.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}/`}
                  className="group block rounded-2xl border p-5 transition-colors"
                  style={{
                    background: "var(--bg-surface)",
                    borderColor: "var(--scrim-white-08)",
                  }}
                >
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {post.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs py-0">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <h2
                    className="font-semibold text-base mb-2 group-hover:underline underline-offset-4 line-clamp-2"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {post.title}
                  </h2>
                  <p
                    className="text-sm leading-relaxed mb-4 line-clamp-2"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{ background: "var(--bg-elevated)", color: "var(--brand-accent-text)" }}
                        aria-hidden="true"
                      >
                        {post.authorInitials}
                      </div>
                      <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>
                        {post.author}
                      </span>
                    </div>
                    <span
                      className="flex items-center gap-1 text-xs"
                      style={{ color: "var(--text-tertiary)" }}
                    >
                      <Clock size={11} aria-hidden="true" />
                      {post.readTime} min
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
