import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { blogPosts } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "L&D insights, skill-building strategies, and product updates from the Ascend team.",
};

export default function BlogPage() {
  const [featured, ...rest] = blogPosts;

  return (
    <SiteShell>
      {/* Hero */}
      <section className="pt-24 pb-14 bg-(--bg-base)">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <Badge variant="emerald" className="mb-4">Blog</Badge>
          <h1 className="text-4xl font-bold text-(--text-primary) sm:text-5xl">
            L&D insights & updates
          </h1>
          <p className="mt-4 text-lg text-(--text-secondary)">
            Practical tips on building a learning culture, closing skill gaps, and measuring what matters.
          </p>
        </div>
      </section>

      <section className="pb-20 bg-(--bg-base)">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Featured post */}
          {featured && (
            <Link
              href={`/blog/${featured.slug}/`}
              className="group block panel p-6 mb-8 hover:shadow-md transition-shadow duration-200"
            >
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {featured.tags.slice(0, 2).map((tag) => (
                  <Badge key={tag} variant="emerald" className="text-[10px]">{tag}</Badge>
                ))}
                <span className="text-xs text-(--text-tertiary) ml-auto flex items-center gap-1">
                  <Clock className="h-3 w-3" aria-hidden />
                  {featured.readTime} min read
                </span>
              </div>
              <h2 className="text-xl font-bold text-(--text-primary) group-hover:text-(--brand-accent-text) transition-colors mb-2 leading-snug">
                {featured.title}
              </h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed mb-4 max-w-3xl">
                {featured.excerpt}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-(--text-tertiary)">
                  {featured.author} · {featured.date}
                </span>
                <span className="text-xs font-medium text-(--brand-accent-text) flex items-center gap-1 group-hover:gap-2 transition-all">
                  Read more <ArrowRight className="h-3 w-3" aria-hidden />
                </span>
              </div>
            </Link>
          )}

          {/* Post grid */}
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}/`}
                  className="group flex flex-col h-full panel p-5 hover:shadow-md transition-shadow duration-200"
                >
                  <div className="flex flex-wrap items-center gap-1.5 mb-3">
                    {post.tags.slice(0, 1).map((tag) => (
                      <Badge key={tag} variant="default" className="text-[10px]">{tag}</Badge>
                    ))}
                  </div>
                  <h3 className="text-sm font-semibold text-(--text-primary) group-hover:text-(--brand-accent-text) transition-colors mb-2 leading-snug line-clamp-2 flex-1">
                    {post.title}
                  </h3>
                  <p className="text-xs text-(--text-secondary) mb-4 line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-(--border-default)">
                    <span className="text-[10px] text-(--text-tertiary)">
                      {post.author} · {post.date}
                    </span>
                    <span className="flex items-center gap-0.5 text-[10px] text-(--text-tertiary)">
                      <Clock className="h-2.5 w-2.5" aria-hidden />
                      {post.readTime}m
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </SiteShell>
  );
}
