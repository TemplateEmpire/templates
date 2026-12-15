import { describe, expect, it } from 'vitest';
import {
  buildRssFeed,
  buildSitemapEntries,
  getSiteBaseUrl,
} from '@/lib/cms/feeds';
import type { CmsPostRecord } from '@/services/cms.service';

const basePost: CmsPostRecord = {
  id: 'post-1',
  type: 'post',
  authorId: 'user-1',
  authorName: 'Ada Editor',
  categoryId: 'cat-1',
  category: { id: 'cat-1', name: 'Strategy', slug: 'strategy', parentId: null, description: null },
  tags: [{ id: 'tag-1', name: 'CMS', slug: 'cms' }],
  featuredImageUploadId: null,
  ogImageUploadId: null,
  featuredImage: null,
  ogImage: null,
  title: 'Editorial Systems & Workflow',
  slug: 'editorial-systems',
  excerpt: 'Structured content for every channel.',
  bodyMarkdown: '# Editorial Systems',
  bodyHtml: null,
  status: 'published',
  seoTitle: 'Editorial Systems',
  seoDescription: 'Structured content.',
  canonicalUrl: null,
  readingTimeMinutes: 3,
  tableOfContents: [],
  scheduledAt: null,
  publishedAt: '2026-04-29T12:30:00.000Z',
  createdAt: '2026-04-29T12:00:00.000Z',
  updatedAt: '2026-04-29T13:00:00.000Z',
};

describe('CMS feeds', () => {
  it('normalises the configured site URL without a trailing slash', () => {
    expect(getSiteBaseUrl()).toBe('https://example.com');
  });

  it('builds escaped RSS XML for published posts', () => {
    const xml = buildRssFeed({
      posts: [basePost],
      siteUrl: 'https://example.com/',
      title: 'Inkwell',
      description: 'Editorial publishing',
    });

    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain('<title>Editorial Systems &amp; Workflow</title>');
    expect(xml).toContain('<link>https://example.com/blog/editorial-systems</link>');
    expect(xml).toContain('<category>Strategy</category>');
    expect(xml).toContain('<category>CMS</category>');
    expect(xml).toContain('<pubDate>Wed, 29 Apr 2026 12:30:00 GMT</pubDate>');
  });

  it('builds sitemap entries for the core public pages and posts', () => {
    const entries = buildSitemapEntries({
      posts: [basePost],
      pages: [{ ...basePost, id: 'page-1', type: 'page', slug: 'about', title: 'About' }],
      siteUrl: 'https://example.com/',
    });

    expect(entries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ url: 'https://example.com/' }),
        expect.objectContaining({ url: 'https://example.com/blog' }),
        expect.objectContaining({
          url: 'https://example.com/blog/editorial-systems',
          lastModified: new Date('2026-04-29T13:00:00.000Z'),
        }),
        expect.objectContaining({
          url: 'https://example.com/about',
          lastModified: new Date('2026-04-29T13:00:00.000Z'),
        }),
      ]),
    );
  });
});
