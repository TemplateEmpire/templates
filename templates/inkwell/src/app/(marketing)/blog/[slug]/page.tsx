import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { BlogArticleView } from '@/components/blog/BlogArticleView';
import { toBlogCommentViewModel, toBlogPostViewModel } from '@/components/blog/blog-types';
import { SITE_CONFIG } from '@/lib/site-config';
import {
  getPublishedPostBySlug,
  listApprovedComments,
  listRelatedPublishedPosts,
  recordPostView,
} from '@/services/cms.service';

interface BlogArticlePageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) return {};
  const title = post.seoTitle ?? post.title;
  const description = post.seoDescription ?? post.excerpt ?? undefined;
  const canonicalUrl = post.canonicalUrl ?? new URL(`/blog/${post.slug}`, SITE_CONFIG.urls.home).toString();
  const image = post.ogImage ?? post.featuredImage;
  const imageMeta = image
    ? { url: new URL(image.url, SITE_CONFIG.urls.home).toString(), alt: image.altText ?? post.title }
    : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      type: 'article',
      url: canonicalUrl,
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt,
      authors: post.authorName ? [post.authorName] : undefined,
      tags: post.tags.map((tag) => tag.name),
      images: imageMeta ? [{ url: imageMeta.url, alt: imageMeta.alt }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: imageMeta ? [imageMeta.url] : undefined,
    },
  };
}

export default async function BlogArticlePage({ params }: BlogArticlePageProps): Promise<React.ReactElement> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) notFound();

  const requestHeaders = await headers();
  await recordPostView({
    postId: post.id,
    sessionId: requestHeaders.get('x-session-id'),
    referrer: requestHeaders.get('referer'),
    userAgent: requestHeaders.get('user-agent'),
  });

  const [comments, relatedPosts] = await Promise.all([
    listApprovedComments(post.id),
    listRelatedPublishedPosts({
      postId: post.id,
      categoryId: post.categoryId,
      tagIds: post.tags.map((tag) => tag.id),
      limit: 3,
    }),
  ]);

  return (
    <BlogArticleView
      post={toBlogPostViewModel(post)}
      comments={comments.map(toBlogCommentViewModel)}
      relatedPosts={relatedPosts.items.map(toBlogPostViewModel)}
    />
  );
}
