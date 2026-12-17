/* DEMO_CONTENT
 * Blog post detail template renders the sample article shell (mock
 * author, fictional narrative, placeholder imagery). Swap with real
 * content from your CMS/MDX pipeline before publishing.
 * See DEMO_CONTENT.md.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { BLOG_POSTS } from "@/lib/emissions-data";
import { BLOG_CONTENT } from "@/lib/blog-content";
import { getCategoryColor } from "@/lib/blog-utils";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/* ── Static params (required for static export) ──────────────────── */
export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

/* ── Types ────────────────────────────────────────────────────────── */
interface PageProps {
  params: Promise<{ slug: string }>;
}

/* ── SEO metadata ─────────────────────────────────────────────────── */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return { title: "Not Found" };
  return {
    title: `${post.title} | Insights`,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}/` },
    openGraph: {
      title: `${post.title} | Insights`,
      description: post.excerpt,
      type: "article",
      publishedTime: post.date,
      authors: [post.author.name],
    },
  };
}

/* ── Helpers ──────────────────────────────────────────────────────── */
function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/* ── Page ─────────────────────────────────────────────────────────── */
export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const content = BLOG_CONTENT[slug];

  const related = [...BLOG_POSTS]
    .filter((p) => p.slug !== slug)
    .sort((a, b) => {
      const aScore = a.category === post.category ? 0 : 1;
      const bScore = b.category === post.category ? 0 : 1;
      return aScore - bScore;
    })
    .slice(0, 2);

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          {/* ── Layout: article + ToC sidebar ─────────────────── */}
          <div className="lg:grid lg:grid-cols-[1fr_220px] lg:gap-14 xl:gap-20">
            {/* ── Article ─────────────────────────────────────── */}
            <article className="max-w-3xl">
              <Link
                href="/blog/"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
              >
                ← All articles
              </Link>

              {/* Article header */}
              <header className="mb-10">
                <div
                  className={cn(
                    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold mb-4",
                    getCategoryColor(post.category)
                  )}
                >
                  {post.category}
                </div>
                <h1 className="text-3xl font-bold text-foreground font-sans md:text-4xl leading-tight mb-6">
                  {post.title}
                </h1>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold flex-shrink-0">
                      {post.author.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-foreground leading-none">
                        {post.author.name}
                      </p>
                      <p className="text-xs mt-0.5">{post.author.role}</p>
                    </div>
                  </div>
                  <span aria-hidden="true" className="text-border hidden sm:inline">·</span>
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                  <span aria-hidden="true" className="text-border">·</span>
                  <span>{post.readTime}</span>
                </div>
              </header>

              <hr className="border-border mb-10" />

              {/* Article body */}
              {content ? (
                <div>
                  {content.sections.map((section) => (
                    <section key={section.id} id={section.id} className="mb-10 scroll-mt-28">
                      <h2 className="text-xl font-bold text-foreground font-sans mb-4">
                        {section.heading}
                      </h2>
                      {section.paragraphs.map((para, i) => (
                        <p
                          key={i}
                          className="text-base leading-7 text-foreground/80 mb-4 last:mb-0"
                        >
                          {para}
                        </p>
                      ))}
                    </section>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground italic">
                  Article content coming soon.
                </p>
              )}
            </article>

            {/* ── ToC sidebar ─────────────────────────────────── */}
            {content && (
              <aside className="hidden lg:block" aria-label="Table of contents">
                <div className="sticky top-24">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                    On this page
                  </p>
                  <nav>
                    <ul className="space-y-1">
                      {content.toc.map((item) => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className="block text-sm text-muted-foreground hover:text-foreground transition-colors leading-snug py-1 border-l-2 border-transparent hover:border-primary pl-3"
                          >
                            {item.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              </aside>
            )}
          </div>

          {/* ── Related articles ──────────────────────────────── */}
          {related.length > 0 && (
            <section
              className="mt-16 pt-12 border-t border-border"
              aria-label="Related articles"
            >
              <h2 className="text-xl font-bold text-foreground mb-6">
                Related articles
              </h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {related.map((p) => (
                  <Card
                    key={p.slug}
                    className="group hover:shadow-md transition-shadow duration-200"
                  >
                    <CardContent className="pt-6">
                      <div
                        className={cn(
                          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold mb-3",
                          getCategoryColor(p.category)
                        )}
                      >
                        {p.category}
                      </div>
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors mb-2 leading-snug">
                        <Link href={`/blog/${p.slug}`}>{p.title}</Link>
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                        {p.excerpt}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{p.author.name}</span>
                        <span aria-hidden="true">·</span>
                        <span>{p.readTime}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
