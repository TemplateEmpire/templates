import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import type { BlogPostViewModel } from './blog-types';

interface BlogIndexViewProps {
  posts: BlogPostViewModel[];
  currentPage?: number;
  hasMore?: boolean;
}

function formatDate(value: string | null): string {
  if (!value) return 'Draft';
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

function pageHref(page: number): string {
  return page <= 1 ? '/blog' : `/blog?page=${page}`;
}

export function BlogIndexView({
  posts,
  currentPage = 1,
  hasMore = false,
}: BlogIndexViewProps): React.ReactElement {
  const [featured, ...rest] = posts;

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 sm:px-12">
      <header className="max-w-3xl border-b pb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Publication</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Inkwell Journal
        </h1>
        <p className="mt-4 text-lg leading-8 text-muted-foreground">
          Field notes, editorial systems, and product publishing patterns from the CMS starter.
        </p>
      </header>

      {!featured ? (
        <div role="status" className="mt-10 rounded-lg border bg-card p-8 text-sm text-muted-foreground">
          No published posts yet.
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <article
            aria-labelledby={`post-${featured.id}`}
            className="overflow-hidden rounded-lg border bg-card"
          >
            {featured.featuredImage && (
              <Image
                src={featured.featuredImage.url}
                alt={featured.featuredImage.altText ?? featured.title}
                width={1200}
                height={630}
                priority
                unoptimized
                className="aspect-[16/9] w-full object-cover"
              />
            )}
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                {featured.category && <span>{featured.category.name}</span>}
                <span>{formatDate(featured.publishedAt)}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-4" />
                  {featured.readingTimeMinutes} min read
                </span>
              </div>
              <h2 id={`post-${featured.id}`} className="mt-5 font-display text-3xl font-semibold tracking-tight">
                {featured.title}
              </h2>
              {featured.excerpt && (
                <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">{featured.excerpt}</p>
              )}
              <Link
                href={`/blog/${featured.slug}`}
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                aria-label={`Read ${featured.title}`}
              >
                Read article
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </article>

          <aside className="rounded-lg border bg-card p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <BookOpen className="size-4" />
              Latest
            </h2>
            <div className="mt-4 space-y-4">
              {[featured, ...rest].map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="block rounded-md border bg-background p-4 transition-colors hover:bg-muted"
                >
                  <span className="text-sm font-medium text-foreground">{post.title}</span>
                  <span className="mt-2 block text-xs text-muted-foreground">
                    {formatDate(post.publishedAt)} / {post.readingTimeMinutes} min read
                  </span>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      )}

      {(currentPage > 1 || hasMore) && (
        <nav aria-label="Pagination" className="mt-10 flex items-center justify-between gap-4 border-t pt-6">
          {currentPage > 1 ? (
            <Link
              href={pageHref(currentPage - 1)}
              className="inline-flex min-h-11 items-center rounded-md border bg-card px-4 text-sm font-medium transition-colors hover:bg-muted"
            >
              Previous page
            </Link>
          ) : <span />}
          <span className="text-sm text-muted-foreground">Page {currentPage}</span>
          {hasMore ? (
            <Link
              href={pageHref(currentPage + 1)}
              className="inline-flex min-h-11 items-center rounded-md border bg-card px-4 text-sm font-medium transition-colors hover:bg-muted"
            >
              Next page
            </Link>
          ) : <span />}
        </nav>
      )}
    </div>
  );
}
