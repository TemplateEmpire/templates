import type {
  CmsCategoryRecord,
  CmsCommentRecord,
  CmsMediaAssetRecord,
  CmsPostRecord,
  CmsTagRecord,
  TocItem,
} from '@/services/cms.service';

export type BlogMediaViewModel = CmsMediaAssetRecord;

export interface BlogPostViewModel {
  id: string;
  type: string;
  title: string;
  slug: string;
  excerpt: string | null;
  bodyMarkdown: string;
  authorName: string | null;
  category: CmsCategoryRecord | null;
  tags: CmsTagRecord[];
  readingTimeMinutes: number;
  tableOfContents: TocItem[];
  publishedAt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  featuredImage: BlogMediaViewModel | null;
  ogImage: BlogMediaViewModel | null;
}

export interface BlogCommentViewModel {
  id: string;
  displayName: string;
  body: string;
  createdAt: string;
}

export function toBlogPostViewModel(post: CmsPostRecord): BlogPostViewModel {
  return {
    id: post.id,
    type: post.type,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    bodyMarkdown: post.bodyMarkdown,
    authorName: post.authorName ?? null,
    category: post.category ?? null,
    tags: post.tags,
    readingTimeMinutes: post.readingTimeMinutes,
    tableOfContents: post.tableOfContents,
    publishedAt: post.publishedAt,
    seoTitle: post.seoTitle,
    seoDescription: post.seoDescription,
    canonicalUrl: post.canonicalUrl,
    featuredImage: post.featuredImage,
    ogImage: post.ogImage,
  };
}

export function toBlogCommentViewModel(comment: CmsCommentRecord): BlogCommentViewModel {
  return {
    id: comment.id,
    displayName: comment.displayName,
    body: comment.body,
    createdAt: comment.createdAt,
  };
}
