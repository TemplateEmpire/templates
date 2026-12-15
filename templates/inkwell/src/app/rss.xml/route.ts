import { NextResponse } from 'next/server';
import { buildRssFeed, getSiteBaseUrl } from '@/lib/cms/feeds';
import { SITE_CONFIG } from '@/lib/site-config';
import { listPublishedPosts } from '@/services/cms.service';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  const { items } = await listPublishedPosts({ limit: 50 });
  const xml = buildRssFeed({
    posts: items,
    siteUrl: getSiteBaseUrl(),
    title: `${SITE_CONFIG.productName} Journal`,
    description: 'Published articles from the Inkwell Blog/CMS starter.',
  });

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
