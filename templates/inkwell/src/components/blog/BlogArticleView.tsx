import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import { BlogComments } from './BlogComments';
import { BlogReadingProgress } from './BlogReadingProgress';
import { MarkdownRenderer } from './markdown-renderer';
import type { BlogCommentViewModel, BlogPostViewModel } from './blog-types';

interface BlogArticleViewProps {
  post: BlogPostViewModel;
  comments?: BlogCommentViewModel[];
  relatedPosts?: BlogPostViewModel[];
}

function formatDate(value: string | null): string {
  if (!value) return 'Unpublished';
  return new Intl.DateTimeFormat('en', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

export function BlogArticleView({
  post,
  comments = [],
  relatedPosts = [],
}: BlogArticleViewProps): React.ReactElement {
  return (
    <article className="mx-auto max-w-6xl px-6 py-14 sm:px-12">
      <BlogReadingProgress />

      <Link
        href="/blog"
        className="inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        All articles
      </Link>

      <header className="mt-8 max-w-4xl border-b pb-8">
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          {post.category && <span>{post.category.name}</span>}
          <span>{formatDate(post.publishedAt)}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-4" />
            {post.readingTimeMinutes} min read
          </span>
        </div>
        <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {post.title}
        </h1>
        {post.excerpt && (
          <p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">{post.excerpt}</p>
        )}
        <p className="mt-5 text-sm text-muted-foreground">
          By <span className="font-medium text-foreground">{post.authorName ?? 'Editorial team'}</span>
        </p>
      </header>

      {post.featuredImage && (
        <figure className="mt-8 max-w-4xl overflow-hidden rounded-lg border bg-card">
          <Image
            src={post.featuredImage.url}
            alt={post.featuredImage.altText ?? post.title}
            width={1200}
            height={630}
            priority
            unoptimized
            className="aspect-[16/9] w-full object-cover"
          />
          {post.featuredImage.caption && (
            <figcaption className="border-t px-4 py-3 text-sm text-muted-foreground">
              {post.featuredImage.caption}
            </figcaption>
          )}
        </figure>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          {post.tableOfContents.length > 0 && (
            <nav aria-label="Article sections" className="rounded-lg border bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sections</p>
              <ol className="mt-3 space-y-2">
                {post.tableOfContents.map((item) => (
                  <li key={item.slug} style={{ paddingLeft: `${Math.max(0, item.level - 2) * 12}px` }}>
                    <a href={`#${item.slug}`} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                      {item.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {post.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span key={tag.id} className="rounded-md border bg-card px-2.5 py-1 text-xs text-muted-foreground">
                  {tag.name}
                </span>
              ))}
            </div>
          )}
        </aside>

        <div className="min-w-0">
          <MarkdownRenderer markdown={post.bodyMarkdown} />
          {relatedPosts.length > 0 && (
            <section className="mt-14 border-t pt-8" aria-labelledby="related-posts-heading">
              <h2
                id="related-posts-heading"
                className="font-display text-2xl font-semibold"
              >
                Related articles
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {relatedPosts.map((relatedPost) => (
                  <Link
                    key={relatedPost.id}
                    href={`/blog/${relatedPost.slug}`}
                    aria-label={`Read related article: ${relatedPost.title}`}
                    className="group rounded-lg border bg-card p-4 transition-colors hover:bg-muted"
                  >
                    <h3 className="text-base font-semibold text-foreground">{relatedPost.title}</h3>
                    {relatedPost.excerpt && (
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                        {relatedPost.excerpt}
                      </p>
                    )}
                    <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary">
                      Read related article
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
          <BlogComments slug={post.slug} comments={comments} />
        </div>
      </div>
    </article>
  );
}
