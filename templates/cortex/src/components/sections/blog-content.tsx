import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { blogPosts } from "@/lib/mock-data";
import { SplitHeading } from "@/components/ui/split-heading";

export function BlogContent() {
  return (
    <div className="py-20 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-12 animate-fade-up">
        <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
          Blog
        </p>
        <SplitHeading
          type="words"
          className="text-[clamp(2rem,4vw,3rem)] font-bold tracking-tight text-(--text-primary)"
        >
          From the Cortex team
        </SplitHeading>
        <p className="mt-3 text-lg text-(--text-secondary)">
          Practical guides on building reliable, auditable AI agent systems.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {blogPosts.map((post, i) => (
          <article
            key={post.slug}
            className="animate-fade-up transition-transform duration-200 hover:-translate-y-1"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <SpotlightCard
              spotlightColor="var(--glow-soft)"
              className="panel flex flex-col h-full hover:border-(--border-hover) transition-colors"
            >
              <div className="p-5 flex-1 flex flex-col gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <Badge key={tag} variant="default">{tag}</Badge>
                  ))}
                </div>
                <h2 className="text-base font-semibold text-(--text-primary) leading-snug">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="hover:text-(--brand-violet) transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--brand-violet) rounded"
                  >
                    {post.title}
                  </Link>
                </h2>
                <p className="text-sm text-(--text-secondary) leading-relaxed flex-1">
                  {post.excerpt}
                </p>
              </div>
              <div className="px-5 pb-4 pt-3 border-t border-(--border-default) flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-(--text-secondary)">{post.author}</p>
                  <p className="text-[11px] text-(--text-tertiary)">{post.authorRole}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-(--text-tertiary)">{post.date}</p>
                  <p className="text-[11px] text-(--text-tertiary)">{post.readTime}m read</p>
                </div>
              </div>
            </SpotlightCard>
          </article>
        ))}
      </div>
    </div>
  );
}
