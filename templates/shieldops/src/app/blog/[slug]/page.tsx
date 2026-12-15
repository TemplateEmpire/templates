import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Calendar, User } from "lucide-react";
import { POSTS, TAG_CLASSES } from "@/components/sections/blog-article-data";
import { SITE_CONFIG } from "@/config/site";
import type { Section } from "@/components/sections/blog-article-data";

function renderSection(s: Section, i: number) {
  switch (s.type) {
    case "p":
      return <p key={i} className="text-foreground leading-relaxed">{s.text}</p>;
    case "h2":
      return <h2 key={i} className="text-xl font-bold text-foreground mt-10 mb-4">{s.text}</h2>;
    case "h3":
      return <h3 key={i} className="text-lg font-semibold text-foreground mt-8 mb-3">{s.text}</h3>;
    case "ul":
      return (
        <ul key={i} className="space-y-2 my-4">
          {s.items.map((item, j) => (
            <li key={j} className="flex gap-3 text-foreground leading-relaxed">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={i} className="space-y-3 my-4">
          {s.items.map((item, j) => (
            <li key={j} className="flex gap-3 text-foreground leading-relaxed">
              <span className="font-mono text-xs text-primary font-bold shrink-0 mt-1 w-5">{j + 1}.</span>
              {item}
            </li>
          ))}
        </ol>
      );
    case "callout": {
      const styles = {
        critical: { border: "border-critical/30", bg: "bg-critical/8",  title: "text-critical" },
        warning:  { border: "border-warning/30",  bg: "bg-warning/8",   title: "text-warning"  },
        info:     { border: "border-info/30",     bg: "bg-info/8",      title: "text-info"     },
      };
      const st = styles[s.variant];
      return (
        <div key={i} className={`my-6 rounded-xl border-l-4 ${st.border} ${st.bg} px-5 py-4`}>
          <div className={`text-sm font-semibold mb-1 ${st.title}`}>{s.title}</div>
          <p className="text-sm text-foreground leading-relaxed">{s.text}</p>
        </div>
      );
    }
    case "code":
      return (
        <div key={i} className="my-6 rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-border">
            <span className="font-mono text-xs text-muted-foreground">{s.lang}</span>
          </div>
          <pre className="p-4 text-xs font-mono text-foreground overflow-x-auto leading-relaxed whitespace-pre-wrap">{s.text}</pre>
        </div>
      );
  }
}

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = POSTS.find((p) => p.slug === slug);
  return {
    title: post?.title ?? "Blog",
    description: post ? `${post.readTime} read · ${SITE_CONFIG.name} Security Blog` : undefined,
    alternates: { canonical: `/blog/${slug}/` },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const tagStyle = TAG_CLASSES[post.tagClass] ?? "bg-muted text-muted-foreground";

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen bg-background">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          {/* Back link */}
          <Link href="/blog/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-10"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to blog
          </Link>

          {/* Article header */}
          <header className="mb-10">
            <span className={`inline-block text-xs rounded-full px-3 py-1 font-mono font-semibold mb-4 ${tagStyle}`}>
              {post.tag}
            </span>
            <h1 className="text-3xl font-bold leading-tight text-foreground mb-6">{post.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground border-t border-border pt-5">
              <span className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" />
                <span className="text-foreground font-medium">{post.author}</span>
                <span>·</span>
                <span>{post.role}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {post.date}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {post.readTime}
              </span>
            </div>
          </header>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-primary/40 via-border to-transparent mb-10" />

          {/* Article body */}
          <article className="space-y-5">
            {post.sections.map((s, i) => renderSection(s, i))}
          </article>

          {/* Footer CTA */}
          <div className="mt-16 rounded-xl border border-primary/20 bg-primary/5 p-6 text-center">
            <div className="text-sm font-semibold text-foreground mb-1">Ready to see {SITE_CONFIG.name} in action?</div>
            <p className="text-sm text-muted-foreground mb-4">
              Join 2,000+ security teams protecting their infrastructure.
            </p>
            <Link href="/register/"
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand-accent)] px-5 py-2 text-sm font-medium text-[var(--brand-accent-foreground)] hover:bg-[var(--brand-accent-hover)] transition-colors"
            >
              Get a free demo
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
