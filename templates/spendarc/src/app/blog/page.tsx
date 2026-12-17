import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { BLOG_POSTS } from "@/lib/finance-data";
import { SITE_CONFIG } from "@/config/site";
import { CATEGORY_GRADIENTS, DEFAULT_GRADIENT } from "@/lib/blog-category-data";

export const metadata: Metadata = {
  alternates: { canonical: "/blog/" },
  title: "Blog",
  description: `Insights on corporate expense management, virtual cards, and B2B spend analytics from the ${SITE_CONFIG.name} finance team.`,
};

function CategoryThumbnail({ category, featured = false }: { category: string; featured?: boolean }) {
  const { gradient, accent } = CATEGORY_GRADIENTS[category] ?? DEFAULT_GRADIENT;
  return (
    <div
      className={`relative overflow-hidden rounded-lg ${featured ? "h-full min-h-[200px]" : "mb-4 h-36"}`}
      style={{ backgroundImage: gradient }}
      aria-hidden="true"
    >
      {/* Abstract grid pattern */}
      <svg className="absolute inset-0 h-full w-full opacity-10" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id={`grid-${category.replace(/\s/g, "")}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="white" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${category.replace(/\s/g, "")})`} />
      </svg>
      {/* Glowing orb */}
      <div
        className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full opacity-30 blur-2xl"
        style={{ backgroundColor: accent }}
      />
      <div
        className="absolute -top-4 -left-4 h-20 w-20 rounded-full opacity-20 blur-xl"
        style={{ backgroundColor: accent }}
      />
      {/* Category badge */}
      <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
        <span
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: accent, textShadow: "var(--text-shadow-overlay)" }}
        >
          {category}
        </span>
      </div>
    </div>
  );
}

export default function BlogIndexPage() {
  const [featured, ...rest] = BLOG_POSTS;

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="pt-16">
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h1 className="mb-12 font-sans text-4xl font-bold text-foreground">
              Fintech insights
            </h1>

            {/* Featured */}
            {featured && (
              <Link
                href={`/blog/${featured.slug}`}
                className="mb-12 grid grid-cols-1 gap-8 rounded-xl border border-border bg-card p-8 transition-colors hover:border-primary/40 lg:grid-cols-2"
              >
                <div>
                  <Badge variant="secondary" className="mb-4">{featured.category}</Badge>
                  <h2 className="text-2xl font-bold text-foreground">{featured.title}</h2>
                  <p className="mt-3 text-muted-foreground">{featured.excerpt}</p>
                  <div className="mt-6 flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(featured.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {featured.readTime} read
                    </span>
                  </div>
                  <div className="mt-4 text-sm">
                    <span className="font-medium text-foreground">{featured.author}</span>
                    <span className="text-muted-foreground"> · {featured.authorRole}</span>
                  </div>
                </div>
                <CategoryThumbnail category={featured.category} featured />
              </Link>
            )}

            {/* Grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="flex flex-col rounded-xl border border-border bg-card transition-colors hover:border-primary/40 overflow-hidden"
                >
                  <CategoryThumbnail category={post.category} />
                  <div className="flex flex-col flex-1 p-6 pt-2">
                    <Badge variant="secondary" className="mb-3 w-fit">{post.category}</Badge>
                    <h2 className="font-semibold text-foreground">{post.title}</h2>
                    <p className="mt-2 flex-1 text-sm text-muted-foreground line-clamp-3">
                      {post.excerpt}
                    </p>
                    <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(post.date).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
                      </span>
                      <span>{post.readTime} read</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
