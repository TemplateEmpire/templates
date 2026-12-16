import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { blogArticles } from "@/lib/blog-articles";
import { blogPosts } from "@/lib/mock-data";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}/` },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const index = blogPosts.findIndex((p) => p.slug === slug);
  const post = blogPosts[index];
  const sections = blogArticles[slug];
  if (!post || !sections) notFound();
  const next = blogPosts[(index + 1) % blogPosts.length];

  return (
    <SiteShell>
      <article className="bg-(--bg-base) pt-24 pb-20">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <Link
            href="/blog/"
            className="mb-8 inline-flex items-center gap-1.5 text-sm text-(--text-secondary) transition-colors hover:text-(--text-primary)"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            All articles
          </Link>

          <header className="mb-10 border-b border-(--border-default) pb-8">
            <div className="mb-4 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="emerald" className="text-[10px]">{tag}</Badge>
              ))}
            </div>
            <h1 className="text-balance text-3xl font-bold leading-tight text-(--text-primary) sm:text-4xl">
              {post.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-(--text-secondary)">{post.excerpt}</p>
            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-(--text-tertiary)">
              <span>{post.author}</span>
              <span>{post.date}</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden />
                {post.readTime} min read
              </span>
            </p>
          </header>

          <div className="space-y-10">
            {sections.map((section, i) => (
              <section key={section.heading ?? i} className="space-y-4">
                {section.heading && (
                  <h2 className="text-xl font-semibold text-(--text-primary)">{section.heading}</h2>
                )}
                {section.paragraphs.map((text) => (
                  <p key={text} className="leading-relaxed text-(--text-secondary)">{text}</p>
                ))}
                {section.list && (
                  <ul className="list-disc space-y-2 pl-5 leading-relaxed text-(--text-secondary) marker:text-(--brand-accent-text)">
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {next && (
            <Link href={`/blog/${next.slug}/`} className="group panel mt-14 block p-6">
              <span className="text-xs font-medium text-(--text-tertiary)">Next article</span>
              <span className="mt-1 flex items-center justify-between gap-4 font-semibold text-(--text-primary)">
                {next.title}
                <ArrowRight className="h-4 w-4 shrink-0 text-(--brand-accent-text)" aria-hidden />
              </span>
            </Link>
          )}
        </div>
      </article>
    </SiteShell>
  );
}
