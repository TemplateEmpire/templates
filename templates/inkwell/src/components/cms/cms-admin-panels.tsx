import { useState, type FormEvent, type ReactNode } from 'react';
import { FileText, FolderTree, History, Image as ImageIcon, Plus, Search, Tags } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { CmsCategory, CmsMediaItem, CmsPost, CmsRevision, CmsTag, EditorState } from './cms-admin-types';

interface ContentTreeProps {
  posts: CmsPost[];
  categories: CmsCategory[];
  tags: CmsTag[];
  mediaItems: CmsMediaItem[];
  editor: EditorState;
  onCategorySelect: (categoryId: string) => void;
  onTagToggle: (tagId: string) => void;
  onCreateCategory: (input: { name: string; parentId: string; description: string }) => Promise<void>;
  onCreateTag: (name: string) => Promise<void>;
}

interface PostListProps {
  posts: CmsPost[];
  selectedPostId: string | null;
  search: string;
  draftCount: number;
  mediaCount: number;
  onSearch: (value: string) => void;
  onSelectPost: (post: CmsPost) => void;
}

interface EditorPanelProps {
  selectedPost: CmsPost | null;
  displayStatus: string;
  editor: EditorState;
  categories: CmsCategory[];
  mediaItems: CmsMediaItem[];
  onEditorChange: <K extends keyof EditorState>(key: K, value: EditorState[K]) => void;
}

interface PreviewPanelProps {
  bodyMarkdown: string;
}

interface MediaLibraryProps {
  mediaItems: CmsMediaItem[];
  onUpload: (file: File) => void;
}

interface RevisionHistoryProps {
  revisions: CmsRevision[];
}

function renderMarkdownPreview(markdown: string): ReactNode {
  const blocks = markdown
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  if (blocks.length === 0) {
    return <p className="text-sm text-muted-foreground">Draft body is empty.</p>;
  }

  return blocks.map((block, index) => {
    if (block.startsWith('### ')) {
      return (
        <h4 key={`${index}-${block}`} className="text-sm font-semibold text-foreground">
          {block.slice(4)}
        </h4>
      );
    }
    if (block.startsWith('## ')) {
      return (
        <h3 key={`${index}-${block}`} className="text-base font-semibold text-foreground">
          {block.slice(3)}
        </h3>
      );
    }
    if (block.startsWith('# ')) {
      return (
        <h2 key={`${index}-${block}`} className="font-display text-xl font-semibold text-foreground">
          {block.slice(2)}
        </h2>
      );
    }
    return (
      <p key={`${index}-${block}`} className="break-words text-sm leading-6 text-muted-foreground">
        {block}
      </p>
    );
  });
}

export function ContentTree({
  posts,
  categories,
  tags,
  mediaItems,
  editor,
  onCategorySelect,
  onTagToggle,
  onCreateCategory,
  onCreateTag,
}: ContentTreeProps): React.ReactElement {
  const postCount = posts.filter((post) => post.type === 'post').length;
  const pageCount = posts.filter((post) => post.type === 'page').length;
  const [categoryName, setCategoryName] = useState('');
  const [categoryParentId, setCategoryParentId] = useState('');
  const [tagName, setTagName] = useState('');
  const [taxonomySaving, setTaxonomySaving] = useState(false);

  const submitCategory = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const trimmedName = categoryName.trim();
    if (!trimmedName) return;
    setTaxonomySaving(true);
    try {
      await onCreateCategory({
        name: trimmedName,
        parentId: categoryParentId,
        description: '',
      });
      setCategoryName('');
      setCategoryParentId('');
    } catch {
      // The parent console owns the visible error banner; keep form input intact for retry.
    } finally {
      setTaxonomySaving(false);
    }
  };

  const submitTag = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const trimmedName = tagName.trim();
    if (!trimmedName) return;
    setTaxonomySaving(true);
    try {
      await onCreateTag(trimmedName);
      setTagName('');
    } catch {
      // The parent console owns the visible error banner; keep form input intact for retry.
    } finally {
      setTaxonomySaving(false);
    }
  };

  return (
    <aside className="min-w-0 space-y-4 overflow-hidden rounded-lg border bg-card p-4">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
        <div className="flex h-12 items-center gap-2 rounded-md border border-border bg-background px-4 text-sm" aria-label={`Posts ${postCount}`}>
          <FileText className="size-4" />
          <span>Posts</span>
          <span className="ml-auto tabular-nums">{postCount}</span>
        </div>
        <div className="flex h-12 items-center gap-2 rounded-md border border-border bg-background px-4 text-sm" aria-label={`Pages ${pageCount}`}>
          <FileText className="size-4" />
          <span>Pages</span>
          <span className="ml-auto tabular-nums">{pageCount}</span>
        </div>
        <div className="flex h-12 items-center gap-2 rounded-md border border-border bg-background px-4 text-sm" aria-label={`Categories ${categories.length}`}>
          <FolderTree className="size-4" />
          <span>Categories</span>
          <span className="ml-auto tabular-nums">{categories.length}</span>
        </div>
      </div>

      <section aria-label="Taxonomy" className="space-y-3">
        <h2 className="text-sm font-semibold">Taxonomy</h2>
        <div className="space-y-2">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className="flex min-h-11 w-full min-w-0 items-center justify-between gap-3 rounded-md px-3 text-left text-sm hover:bg-muted"
              onClick={() => onCategorySelect(category.id)}
            >
              <span className="min-w-0 truncate">{category.name}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{category.slug}</span>
            </button>
          ))}
        </div>
        <form onSubmit={submitCategory} className="space-y-2 rounded-md border border-border bg-background p-3">
          <label htmlFor="cms-new-category" className="text-xs font-medium text-muted-foreground">
            New category
          </label>
          <Input
            id="cms-new-category"
            value={categoryName}
            onChange={(event) => setCategoryName(event.target.value)}
            placeholder="Category name"
          />
          <select
            value={categoryParentId}
            onChange={(event) => setCategoryParentId(event.target.value)}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            aria-label="Parent category"
          >
            <option value="">Top-level category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                Child of {category.name}
              </option>
            ))}
          </select>
          <Button type="submit" size="sm" className="w-full" disabled={!categoryName.trim() || taxonomySaving}>
            <Plus className="size-4" />
            Add category
          </Button>
        </form>
      </section>

      <section aria-label="Tags" className="space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Tags className="size-4" />
          Tags
        </h2>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              className={cn(
                'min-h-9 rounded-md border px-2.5 text-xs transition-colors',
                editor.tagIds.includes(tag.id)
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background hover:bg-muted',
              )}
              onClick={() => onTagToggle(tag.id)}
            >
              {tag.name}
            </button>
          ))}
        </div>
        <form onSubmit={submitTag} className="flex gap-2">
          <Input
            value={tagName}
            onChange={(event) => setTagName(event.target.value)}
            placeholder="New tag"
            aria-label="New tag"
          />
          <Button type="submit" size="icon" disabled={!tagName.trim() || taxonomySaving} aria-label="Add tag">
            <Plus className="size-4" />
          </Button>
        </form>
      </section>

      <div className="rounded-md bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
        Media <span className="font-medium text-foreground">{mediaItems.length}</span>
      </div>
    </aside>
  );
}

export function PostList({
  posts,
  selectedPostId,
  search,
  draftCount,
  mediaCount,
  onSearch,
  onSelectPost,
}: PostListProps): React.ReactElement {
  return (
    <section className="min-w-0 space-y-3 overflow-hidden rounded-lg border bg-card p-4" aria-label="Content entries">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search content"
          className="pl-9"
        />
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
        <div className="rounded-md bg-muted/60 px-3 py-2">
          Drafts <span className="font-medium text-foreground">{draftCount}</span>
        </div>
        <div className="rounded-md bg-muted/60 px-3 py-2">
          Media <span className="font-medium text-foreground">{mediaCount}</span>
        </div>
      </div>
      <div className="max-h-[520px] space-y-2 overflow-auto pr-1">
        {posts.map((post) => (
          <button
            key={post.id}
            type="button"
            onClick={() => onSelectPost(post)}
            className={cn(
              'min-h-24 w-full min-w-0 rounded-lg border p-3 text-left transition-colors',
              selectedPostId === post.id ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted',
            )}
          >
            <div className="flex min-w-0 items-center justify-between gap-3">
              <span className="min-w-0 truncate font-medium text-foreground">{post.title}</span>
              <span className="shrink-0 rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                {post.type} / {post.status}
              </span>
            </div>
            <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{post.excerpt ?? post.slug}</p>
            <p className="mt-3 text-xs text-muted-foreground">{post.readingTimeMinutes} min read</p>
          </button>
        ))}
      </div>
    </section>
  );
}

export function EditorPanel({
  selectedPost,
  displayStatus,
  editor,
  categories,
  mediaItems,
  onEditorChange,
}: EditorPanelProps): React.ReactElement {
  return (
    <section className="min-w-0 space-y-4 overflow-hidden rounded-lg border bg-card p-4" aria-label="Editor">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div data-testid="cms-editor-status" className="text-sm text-muted-foreground">
          Status <span className="font-medium text-foreground">{displayStatus}</span>
        </div>
        <span className="min-w-0 break-all text-xs text-muted-foreground">{selectedPost?.slug ?? 'untitled-draft'}</span>
      </div>

      <div className="grid gap-2">
        <label htmlFor="cms-title" className="text-sm font-medium">
          Title
        </label>
        <Input
          id="cms-title"
          value={editor.title}
          onChange={(event) => onEditorChange('title', event.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <label htmlFor="cms-excerpt" className="text-sm font-medium">
          Excerpt
        </label>
        <Input
          id="cms-excerpt"
          value={editor.excerpt}
          onChange={(event) => onEditorChange('excerpt', event.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <label htmlFor="cms-category" className="text-sm font-medium">
          Category
        </label>
        <select
          id="cms-category"
          value={editor.categoryId}
          onChange={(event) => onEditorChange('categoryId', event.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <option value="">Uncategorised</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-2">
          <label htmlFor="cms-featured-image" className="text-sm font-medium">
            Featured image
          </label>
          <select
            id="cms-featured-image"
            value={editor.featuredImageUploadId}
            onChange={(event) => onEditorChange('featuredImageUploadId', event.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <option value="">None</option>
            {mediaItems.map((item) => (
              <option key={item.id} value={item.uploadId}>
                {item.altText || item.filename}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2">
          <label htmlFor="cms-social-image" className="text-sm font-medium">
            Social image
          </label>
          <select
            id="cms-social-image"
            value={editor.ogImageUploadId}
            onChange={(event) => onEditorChange('ogImageUploadId', event.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <option value="">None</option>
            {mediaItems.map((item) => (
              <option key={item.id} value={item.uploadId}>
                {item.altText || item.filename}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-2">
        <label htmlFor="cms-scheduled-at" className="text-sm font-medium">
          Schedule publish time
        </label>
        <Input
          id="cms-scheduled-at"
          type="datetime-local"
          value={editor.scheduledAt}
          onChange={(event) => onEditorChange('scheduledAt', event.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <label htmlFor="cms-body" className="text-sm font-medium">
          Markdown body
        </label>
        <textarea
          id="cms-body"
          value={editor.bodyMarkdown}
          onChange={(event) => onEditorChange('bodyMarkdown', event.target.value)}
          className="min-h-72 resize-y rounded-md border border-input bg-background px-3 py-2 font-mono text-sm leading-6 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
      </div>
    </section>
  );
}

export function RevisionHistory({ revisions }: RevisionHistoryProps): React.ReactElement {
  return (
    <section className="min-w-0 space-y-3 overflow-hidden rounded-lg border bg-card p-4" aria-label="Revision history">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <History className="size-4" />
        Revision history
      </h2>
      {revisions.length === 0 ? (
        <p className="text-sm text-muted-foreground">No revisions yet.</p>
      ) : (
        <div className="space-y-2">
          {revisions.map((revision) => (
            <div key={revision.id} className="rounded-md border bg-background p-3">
              <p className="text-sm font-medium">Version {revision.version}</p>
              <p className="mt-1 break-words text-xs text-muted-foreground">
                {revision.title} / {revision.status}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function PreviewPanel({ bodyMarkdown }: PreviewPanelProps): React.ReactElement {
  return (
    <section className="min-w-0 space-y-3 overflow-hidden rounded-lg border bg-card p-4" aria-label="Live preview">
      <h2 className="text-sm font-semibold">Live preview</h2>
      <div className="min-w-0 space-y-3 overflow-hidden rounded-md bg-background p-4">
        {renderMarkdownPreview(bodyMarkdown)}
      </div>
    </section>
  );
}

export function MediaLibrary({ mediaItems, onUpload }: MediaLibraryProps): React.ReactElement {
  return (
    <section className="min-w-0 space-y-3 overflow-hidden rounded-lg border bg-card p-4" aria-label="Media library">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <ImageIcon className="size-4" />
        Media library
      </h2>
      <div className="grid gap-2">
        <label htmlFor="cms-media-upload" className="text-sm font-medium">
          Upload media
        </label>
        <Input
          id="cms-media-upload"
          type="file"
          accept="image/*"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) onUpload(file);
            event.currentTarget.value = '';
          }}
        />
      </div>
      <div className="space-y-2">
        {mediaItems.map((item) => (
          <div key={item.id} className="rounded-md border bg-background p-3">
            <p className="break-all text-sm font-medium">{item.filename}</p>
            <p className="mt-1 break-words text-xs text-muted-foreground">{item.caption ?? item.mimeType}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
