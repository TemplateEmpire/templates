import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CmsStaticPageView } from '@/components/blog/CmsStaticPageView';
import { toBlogPostViewModel } from '@/components/blog/blog-types';
import { SITE_CONFIG } from '@/lib/site-config';
import { getPublishedPageBySlug } from '@/services/cms.service';

interface CmsPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: CmsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedPageBySlug(slug);
  if (!page) return {};
  const title = page.seoTitle ?? page.title;
  const description = page.seoDescription ?? page.excerpt ?? undefined;
  const canonicalUrl = page.canonicalUrl ?? new URL(`/${page.slug}`, SITE_CONFIG.urls.home).toString();
  const image = page.ogImage ?? page.featuredImage;
  const imageMeta = image
    ? { url: new URL(image.url, SITE_CONFIG.urls.home).toString(), alt: image.altText ?? page.title }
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
      type: 'website',
      url: canonicalUrl,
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

export default async function CmsPage({ params }: CmsPageProps): Promise<React.ReactElement> {
  const { slug } = await params;
  const page = await getPublishedPageBySlug(slug);
  if (!page) notFound();

  return <CmsStaticPageView page={toBlogPostViewModel(page)} />;
}
