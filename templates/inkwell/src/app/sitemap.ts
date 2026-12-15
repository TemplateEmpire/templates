import type { MetadataRoute } from 'next';
import { buildSitemapEntries, getSiteBaseUrl } from '@/lib/cms/feeds';
import { listPublishedPages, listPublishedPosts } from '@/services/cms.service';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, pages] = await Promise.all([
    listPublishedPosts({ limit: 100 }),
    listPublishedPages({ limit: 100 }),
  ]);
  return buildSitemapEntries({
    posts: posts.items,
    pages: pages.items,
    siteUrl: getSiteBaseUrl(),
  });
}
