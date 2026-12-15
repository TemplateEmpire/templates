import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import type { BlogPostViewModel } from './blog-types';
import { MarkdownRenderer } from './markdown-renderer';

interface CmsStaticPageViewProps {
  page: BlogPostViewModel;
}

export function CmsStaticPageView({ page }: CmsStaticPageViewProps): React.ReactElement {
  return (
    <main className="mx-auto max-w-4xl px-6 py-14 sm:px-12">
      <Link
        href="/blog"
        className="inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to journal
      </Link>

      <header className="mt-8 border-b pb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Page</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {page.title}
        </h1>
        {page.excerpt && (
          <p className="mt-5 text-lg leading-8 text-muted-foreground">{page.excerpt}</p>
        )}
      </header>

      {page.featuredImage && (
        <figure className="mt-8 overflow-hidden rounded-lg border bg-card">
          <Image
            src={page.featuredImage.url}
            alt={page.featuredImage.altText ?? page.title}
            width={1200}
            height={630}
            unoptimized
            className="aspect-[16/9] w-full object-cover"
          />
          {page.featuredImage.caption && (
            <figcaption className="border-t px-4 py-3 text-sm text-muted-foreground">
              {page.featuredImage.caption}
            </figcaption>
          )}
        </figure>
      )}

      <div className="mt-10">
        <MarkdownRenderer markdown={page.bodyMarkdown} />
      </div>
    </main>
  );
}
