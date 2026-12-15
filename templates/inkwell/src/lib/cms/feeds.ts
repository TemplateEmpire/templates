import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';
import type { CmsPostRecord } from '@/services/cms.service';

interface RssInput {
  posts: CmsPostRecord[];
  siteUrl: string;
  title: string;
  description: string;
}

interface SitemapInput {
  posts: CmsPostRecord[];
  pages?: CmsPostRecord[];
  siteUrl: string;
}

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

export function getSiteBaseUrl(): string {
  return stripTrailingSlash(SITE_CONFIG.urls.home);
}

function postUrl(siteUrl: string, post: CmsPostRecord): string {
  if (post.canonicalUrl) return post.canonicalUrl;
  return `${stripTrailingSlash(siteUrl)}/blog/${post.slug}`;
}

function pageUrl(siteUrl: string, page: CmsPostRecord): string {
  if (page.canonicalUrl) return page.canonicalUrl;
  return `${stripTrailingSlash(siteUrl)}/${page.slug}`;
}

function formatRssDate(value: string | null): string {
  return new Date(value ?? Date.now()).toUTCString();
}

export function buildRssFeed({ posts, siteUrl, title, description }: RssInput): string {
  const baseUrl = stripTrailingSlash(siteUrl);
  const latestDate = posts[0]?.updatedAt ?? new Date().toISOString();
  const items = posts.map((post) => {
    const categories = [
      post.category?.name,
      ...post.tags.map((tag) => tag.name),
    ]
      .filter((value): value is string => Boolean(value))
      .map((value) => `      <category>${xmlEscape(value)}</category>`)
      .join('\n');

    return [
      '    <item>',
      `      <title>${xmlEscape(post.title)}</title>`,
      `      <link>${xmlEscape(postUrl(baseUrl, post))}</link>`,
      `      <guid isPermaLink="true">${xmlEscape(postUrl(baseUrl, post))}</guid>`,
      `      <description>${xmlEscape(post.excerpt ?? post.seoDescription ?? '')}</description>`,
      `      <pubDate>${formatRssDate(post.publishedAt)}</pubDate>`,
      `      <author>${xmlEscape(post.authorName ?? SITE_CONFIG.productName)}</author>`,
      categories,
      '    </item>',
    ].filter(Boolean).join('\n');
  }).join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${xmlEscape(title)}</title>`,
    `    <link>${xmlEscape(baseUrl)}</link>`,
    `    <description>${xmlEscape(description)}</description>`,
    `    <language>en</language>`,
    `    <lastBuildDate>${formatRssDate(latestDate)}</lastBuildDate>`,
    `    <atom:link href="${xmlEscape(`${baseUrl}/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

export function buildSitemapEntries({ posts, pages = [], siteUrl }: SitemapInput): MetadataRoute.Sitemap {
  const baseUrl = stripTrailingSlash(siteUrl);
  const now = new Date();
  const coreEntries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: posts[0]?.updatedAt ? new Date(posts[0].updatedAt) : now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
  ];

  return [
    ...coreEntries,
    ...posts.map((post) => ({
      url: postUrl(baseUrl, post),
      lastModified: new Date(post.updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...pages.map((page) => ({
      url: pageUrl(baseUrl, page),
      lastModified: new Date(page.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}
