export type PostStatus = 'draft' | 'scheduled' | 'published' | 'archived';

export interface CmsCategory {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  description: string | null;
}

export interface CmsTag {
  id: string;
  name: string;
  slug: string;
}

export interface CmsPost {
  id: string;
  type: 'post' | 'page';
  title: string;
  slug: string;
  status: PostStatus;
  bodyMarkdown: string;
  excerpt: string | null;
  categoryId: string | null;
  category: CmsCategory | null;
  tags: CmsTag[];
  featuredImageUploadId: string | null;
  ogImageUploadId: string | null;
  featuredImage: CmsMediaItem | null;
  ogImage: CmsMediaItem | null;
  readingTimeMinutes: number;
  tableOfContents: Array<{ level: number; text: string; slug: string }>;
  publishedAt: string | null;
  scheduledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CmsMediaItem {
  id: string;
  uploadId: string;
  url: string;
  filename: string;
  mimeType: string;
  altText: string | null;
  caption: string | null;
  createdAt: string;
}

export interface CmsRevision {
  id: string;
  version: number;
  title: string;
  status: string;
  createdAt: string;
}

export interface ListResponse<T> {
  items: T[];
  hasMore?: boolean;
}

export interface EditorState {
  type: 'post' | 'page';
  title: string;
  excerpt: string;
  bodyMarkdown: string;
  categoryId: string;
  tagIds: string[];
  featuredImageUploadId: string;
  ogImageUploadId: string;
  scheduledAt: string;
}

export const emptyEditor: EditorState = {
  type: 'post',
  title: '',
  excerpt: '',
  bodyMarkdown: '',
  categoryId: '',
  tagIds: [],
  featuredImageUploadId: '',
  ogImageUploadId: '',
  scheduledAt: '',
};

export function editorFromPost(post: CmsPost | null): EditorState {
  if (!post) return emptyEditor;
  return {
    title: post.title,
    type: post.type,
    excerpt: post.excerpt ?? '',
    bodyMarkdown: post.bodyMarkdown,
    categoryId: post.categoryId ?? '',
    tagIds: post.tags.map((tag) => tag.id),
    featuredImageUploadId: post.featuredImageUploadId ?? '',
    ogImageUploadId: post.ogImageUploadId ?? '',
    scheduledAt: toDatetimeLocalValue(post.scheduledAt ?? post.publishedAt),
  };
}

function toDatetimeLocalValue(value: string | null): string {
  if (!value) return '';
  return value.slice(0, 16);
}

export async function readData<T>(response: Response): Promise<T> {
  const payload = (await response.json()) as { data?: T; error?: { message?: string } };
  if (!response.ok || !payload.data) {
    throw new Error(payload.error?.message ?? 'CMS request failed');
  }
  return payload.data;
}
