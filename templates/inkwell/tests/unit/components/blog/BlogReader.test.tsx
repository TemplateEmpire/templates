// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import type { BlogPostViewModel } from '@/components/blog/blog-types';

const post: BlogPostViewModel = {
  id: 'post-1',
  type: 'post',
  title: 'Editorial Systems',
  slug: 'editorial-systems',
  excerpt: 'Structured content for every channel.',
  bodyMarkdown: '# Editorial Systems\n\nStructured content for every channel.\n\n## Workflow\n\n- Draft\n- Review\n- Publish',
  authorName: 'Ada Editor',
  category: { id: 'cat-1', name: 'Strategy', slug: 'strategy', parentId: null, description: null },
  tags: [{ id: 'tag-1', name: 'CMS', slug: 'cms' }],
  readingTimeMinutes: 3,
  tableOfContents: [{ level: 2, text: 'Workflow', slug: 'workflow' }],
  publishedAt: '2026-04-29T12:30:00.000Z',
  seoTitle: null,
  seoDescription: null,
  canonicalUrl: null,
  featuredImage: null,
  ogImage: null,
};

describe('public blog reader UI', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders a publication index with featured post metadata and article links', async () => {
    const { BlogIndexView } = await import('@/components/blog/BlogIndexView');
    render(<BlogIndexView posts={[post]} />);

    expect(screen.getByRole('heading', { name: 'Inkwell Journal' })).toBeInTheDocument();
    const featured = screen.getByRole('article', { name: 'Editorial Systems' });
    expect(within(featured).getByText('Strategy')).toBeInTheDocument();
    expect(within(featured).getByText('3 min read')).toBeInTheDocument();
    expect(within(featured).getByRole('link', { name: 'Read Editorial Systems' })).toHaveAttribute(
      'href',
      '/blog/editorial-systems',
    );
  });

  it('renders a clear empty state when there are no published posts', async () => {
    const { BlogIndexView } = await import('@/components/blog/BlogIndexView');
    render(<BlogIndexView posts={[]} />);

    expect(screen.getByRole('heading', { name: 'Inkwell Journal' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('No published posts yet.');
  });

  it('renders pagination controls for the public article index', async () => {
    const { BlogIndexView } = await import('@/components/blog/BlogIndexView');
    render(<BlogIndexView posts={[post]} currentPage={2} hasMore />);

    expect(screen.getByRole('link', { name: 'Previous page' })).toHaveAttribute('href', '/blog');
    expect(screen.getByRole('link', { name: 'Next page' })).toHaveAttribute('href', '/blog?page=3');
    expect(screen.getByText('Page 2')).toBeInTheDocument();
  });

  it('renders an article with byline, table of contents, tags, and markdown content', async () => {
    const { BlogArticleView } = await import('@/components/blog/BlogArticleView');
    render(<BlogArticleView post={post} comments={[{
      id: 'comment-1',
      displayName: 'Reader One',
      body: 'Useful article.',
      createdAt: '2026-04-29T13:00:00.000Z',
    }]} />);

    expect(screen.getByRole('heading', { name: 'Editorial Systems', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Ada Editor')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Article sections' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Workflow' })).toHaveAttribute('href', '#workflow');
    expect(screen.getByText('CMS')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Workflow', level: 2 })).toHaveAttribute('id', 'workflow');
    expect(screen.getAllByText('Structured content for every channel.').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('heading', { name: 'Comments' })).toBeInTheDocument();
    expect(screen.getByText('Reader One')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit comment' })).toBeInTheDocument();
  });

  it('renders fenced code blocks with language-aware token highlighting', async () => {
    const { BlogArticleView } = await import('@/components/blog/BlogArticleView');
    const { container } = render(<BlogArticleView post={{
      ...post,
      bodyMarkdown: '## Example\n\n```ts\nconst total = 42;\n// explain the result\nreturn "ready";\n```',
    }} />);

    expect(container.querySelector('code.language-ts')).not.toBeNull();
    expect(container.querySelector('[data-token="keyword"]')).toHaveTextContent('const');
    expect(container.querySelector('[data-token="number"]')).toHaveTextContent('42');
    expect(container.querySelector('[data-token="comment"]')).toHaveTextContent('explain');
    expect(container.querySelector('[data-token="string"]')).toHaveTextContent('ready');
  });

  it('renders the featured image for public posts', async () => {
    const { BlogArticleView } = await import('@/components/blog/BlogArticleView');
    render(<BlogArticleView post={{
      ...post,
      featuredImage: {
        id: 'media-1',
        uploadId: 'upload-1',
        url: '/api/blog/media/media-1',
        filename: 'featured.png',
        mimeType: 'image/png',
        storageKey: 'uploads/author-1/featured.png',
        storageProvider: 'local',
        altText: 'Editorial workflow board',
        caption: 'Planning a publishing workflow.',
      },
    }} />);

    expect(screen.getByRole('img', { name: 'Editorial workflow board' })).toHaveAttribute(
      'src',
      expect.stringContaining('/api/blog/media/media-1'),
    );
    expect(screen.getByText('Planning a publishing workflow.')).toBeInTheDocument();
  });

  it('renders related articles and reading progress on article pages', async () => {
    const { BlogArticleView } = await import('@/components/blog/BlogArticleView');
    render(<BlogArticleView post={post} relatedPosts={[{
      ...post,
      id: 'post-2',
      title: 'Content Analytics',
      slug: 'content-analytics',
      excerpt: 'Read the signals editors can act on.',
    }]} />);

    expect(screen.getByRole('progressbar', { name: 'Reading progress' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Related articles' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Read related article: Content Analytics' })).toHaveAttribute(
      'href',
      '/blog/content-analytics',
    );
  });

  it('renders a database-backed static CMS page', async () => {
    const { CmsStaticPageView } = await import('@/components/blog/CmsStaticPageView');
    render(<CmsStaticPageView page={{
      ...post,
      id: 'page-1',
      title: 'About Inkwell',
      slug: 'about',
      bodyMarkdown: '# About Inkwell\n\nA CMS page rendered from the database.',
      type: 'page',
    }} />);

    expect(screen.getByRole('heading', { name: 'About Inkwell', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('A CMS page rendered from the database.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to journal' })).toHaveAttribute('href', '/blog');
  });
});
