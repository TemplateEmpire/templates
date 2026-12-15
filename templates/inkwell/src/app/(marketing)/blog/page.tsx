import type { Metadata } from 'next';
import { BlogIndexView } from '@/components/blog/BlogIndexView';
import { toBlogPostViewModel } from '@/components/blog/blog-types';
import { listPublishedPosts } from '@/services/cms.service';

export const dynamic = 'force-dynamic';
const POSTS_PER_PAGE = 6;

interface BlogPageProps {
  searchParams: Promise<{ page?: string }>;
}

export const metadata: Metadata = {
  title: 'Inkwell Journal',
  description: 'Published articles from the Inkwell Blog/CMS starter.',
};

function parsePage(value: string | undefined): number {
  const parsed = Number.parseInt(value ?? '1', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export default async function BlogPage({ searchParams }: BlogPageProps): Promise<React.ReactElement> {
  const params = await searchParams;
  const currentPage = parsePage(params.page);
  const { items, hasMore } = await listPublishedPosts({
    limit: POSTS_PER_PAGE,
    offset: (currentPage - 1) * POSTS_PER_PAGE,
  });
  return (
    <BlogIndexView
      posts={items.map(toBlogPostViewModel)}
      currentPage={currentPage}
      hasMore={hasMore}
    />
  );
}
