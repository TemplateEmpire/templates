'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Archive, CalendarClock, FileText, Loader2, Plus, Save, Send } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import {
  ContentTree,
  EditorPanel,
  MediaLibrary,
  PostList,
  PreviewPanel,
  RevisionHistory,
} from './cms-admin-panels';
import {
  editorFromPost,
  emptyEditor,
  readData,
  type CmsCategory,
  type CmsMediaItem,
  type CmsPost,
  type CmsRevision,
  type CmsTag,
  type EditorState,
  type ListResponse,
} from './cms-admin-types';

const AUTO_SAVE_DELAY_MS = 1000;

export function CmsAdminConsole(): React.ReactElement {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth, logout } = useAuth();
  const logoutRef = useRef(logout);
  const lastSavedEditorSignatureRef = useRef(editorSignature(emptyEditor));
  const [posts, setPosts] = useState<CmsPost[]>([]);
  const [categories, setCategories] = useState<CmsCategory[]>([]);
  const [tags, setTags] = useState<CmsTag[]>([]);
  const [mediaItems, setMediaItems] = useState<CmsMediaItem[]>([]);
  const [revisions, setRevisions] = useState<CmsRevision[]>([]);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [editor, setEditor] = useState<EditorState>(emptyEditor);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'dirty' | 'saving' | 'saved'>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    logoutRef.current = logout;
  }, [logout]);

  const selectedPost = useMemo(
    () => posts.find((post) => post.id === selectedPostId) ?? null,
    [posts, selectedPostId],
  );

  const draftCount = useMemo(
    () => posts.filter((post) => post.status === 'draft').length,
    [posts],
  );

  const displayStatus = useMemo(() => {
    if (!selectedPost) return 'draft';
    const date = selectedPost.scheduledAt ?? selectedPost.publishedAt;
    // eslint-disable-next-line react-hooks/purity -- Status badge intentionally compares persisted publish time to the current clock.
    if (selectedPost.status === 'published' && date && new Date(date).getTime() > Date.now()) {
      return 'scheduled';
    }
    return selectedPost.status;
  }, [selectedPost]);

  const loadPosts = useCallback(async (query = '') => {
    const trimmed = query.trim();
    const endpoint = trimmed
      ? `/api/cms/posts?search=${encodeURIComponent(trimmed)}`
      : '/api/cms/posts';
    const response = await fetchWithAuth(endpoint);
    if (response.status === 401) {
      await logoutRef.current();
      return;
    }
    const data = await readData<ListResponse<CmsPost>>(response);
    setPosts(data.items);
    setSelectedPostId((current) => {
      if (current && data.items.some((post) => post.id === current)) return current;
      return data.items[0]?.id ?? null;
    });
    if (data.items.length > 0) {
      const current = data.items.find((post) => post.id === selectedPostId) ?? data.items[0] ?? null;
      const nextEditor = editorFromPost(current);
      lastSavedEditorSignatureRef.current = editorSignature(nextEditor);
      setAutoSaveStatus('idle');
      setEditor(nextEditor);
    } else {
      lastSavedEditorSignatureRef.current = editorSignature(emptyEditor);
      setAutoSaveStatus('idle');
      setEditor(emptyEditor);
    }
  }, [fetchWithAuth, selectedPostId]);

  const loadConsole = useCallback(async () => {
    if (authLoading || !isAuthenticated) return;
    try {
      setError(null);
      const [postResponse, categoryResponse, tagResponse, mediaResponse] = await Promise.all([
        fetchWithAuth('/api/cms/posts'),
        fetchWithAuth('/api/cms/categories'),
        fetchWithAuth('/api/cms/tags'),
        fetchWithAuth('/api/cms/media'),
      ]);

      if ([postResponse, categoryResponse, tagResponse, mediaResponse].some((res) => res.status === 401)) {
        await logoutRef.current();
        return;
      }

      const [postData, categoryData, tagData, mediaData] = await Promise.all([
        readData<ListResponse<CmsPost>>(postResponse),
        readData<ListResponse<CmsCategory>>(categoryResponse),
        readData<ListResponse<CmsTag>>(tagResponse),
        readData<ListResponse<CmsMediaItem>>(mediaResponse),
      ]);

      setPosts(postData.items);
      setCategories(categoryData.items);
      setTags(tagData.items);
      setMediaItems(mediaData.items);
      setSelectedPostId(postData.items[0]?.id ?? null);
      const nextEditor = editorFromPost(postData.items[0] ?? null);
      lastSavedEditorSignatureRef.current = editorSignature(nextEditor);
      setAutoSaveStatus('idle');
      setEditor(nextEditor);
    } catch {
      setError('Failed to load CMS content');
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, fetchWithAuth]);

  const loadRevisions = useCallback(async (postId: string | null) => {
    if (!postId || authLoading || !isAuthenticated) {
      setRevisions([]);
      return;
    }
    try {
      const response = await fetchWithAuth(`/api/cms/posts/${postId}/revisions`);
      if (response.status === 401) {
        await logoutRef.current();
        return;
      }
      const data = await readData<ListResponse<CmsRevision>>(response);
      setRevisions(data.items);
    } catch {
      setRevisions([]);
    }
  }, [authLoading, isAuthenticated, fetchWithAuth]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Auth-gated client fetch pattern; loading is resolved by the async loader.
    loadConsole();
  }, [authLoading, isAuthenticated, loadConsole]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Selected-post revision fetch mirrors the existing auth-gated console loader pattern.
    void loadRevisions(selectedPostId);
  }, [loadRevisions, selectedPostId]);

  const selectPost = (post: CmsPost): void => {
    setSelectedPostId(post.id);
    const nextEditor = editorFromPost(post);
    lastSavedEditorSignatureRef.current = editorSignature(nextEditor);
    setAutoSaveStatus('idle');
    setEditor(nextEditor);
  };

  const updateEditor = <K extends keyof EditorState>(key: K, value: EditorState[K]): void => {
    setEditor((current) => ({ ...current, [key]: value }));
  };

  const toggleTag = (tagId: string): void => {
    setEditor((current) => ({
      ...current,
      tagIds: current.tagIds.includes(tagId)
        ? current.tagIds.filter((id) => id !== tagId)
        : [...current.tagIds, tagId],
    }));
  };

  const handleSearch = async (value: string): Promise<void> => {
    setSearch(value);
    try {
      setError(null);
      await loadPosts(value);
    } catch {
      setError('Failed to search content');
    }
  };

  const handleNewDraft = async (type: 'post' | 'page'): Promise<void> => {
    setSaving(true);
    try {
      setError(null);
      const title = type === 'page' ? 'Untitled page' : 'Untitled draft';
      const response = await fetchWithAuth('/api/cms/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          title,
          excerpt: '',
          bodyMarkdown: `# ${title}\n\nStart writing.`,
          categoryId: categories[0]?.id ?? null,
          tagIds: [],
          featuredImageUploadId: null,
          ogImageUploadId: null,
        }),
      });
      const draft = await readData<CmsPost>(response);
      setPosts((current) => [draft, ...current]);
      setSelectedPostId(draft.id);
      const nextEditor = editorFromPost(draft);
      lastSavedEditorSignatureRef.current = editorSignature(nextEditor);
      setAutoSaveStatus('idle');
      setEditor(nextEditor);
    } catch {
      setError('Failed to create draft');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCategory = async (input: {
    name: string;
    parentId: string;
    description: string;
  }): Promise<void> => {
    try {
      setError(null);
      const response = await fetchWithAuth('/api/cms/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: input.name,
          parentId: input.parentId || null,
          description: input.description || null,
        }),
      });
      if (response.status === 401) {
        await logoutRef.current();
        throw new Error('Session expired');
      }
      const category = await readData<CmsCategory>(response);
      setCategories((current) => [...current, category].sort((a, b) => a.name.localeCompare(b.name)));
      updateEditor('categoryId', category.id);
    } catch (error) {
      setError('Failed to create category');
      throw error;
    }
  };

  const handleCreateTag = async (name: string): Promise<void> => {
    try {
      setError(null);
      const response = await fetchWithAuth('/api/cms/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (response.status === 401) {
        await logoutRef.current();
        throw new Error('Session expired');
      }
      const tag = await readData<CmsTag>(response);
      setTags((current) => [...current, tag].sort((a, b) => a.name.localeCompare(b.name)));
      setEditor((current) => ({
        ...current,
        tagIds: current.tagIds.includes(tag.id) ? current.tagIds : [...current.tagIds, tag.id],
      }));
    } catch (error) {
      setError('Failed to create tag');
      throw error;
    }
  };

  const persistEditor = useCallback(async (mode: 'manual' | 'auto'): Promise<void> => {
    if (!selectedPost) return;
    if (mode === 'manual') {
      setSaving(true);
    } else {
      setAutoSaveStatus('saving');
    }
    try {
      setError(null);
      const response = await fetchWithAuth(`/api/cms/posts/${selectedPost.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toSavePayload(editor)),
      });
      const updated = await readData<CmsPost>(response);
      setPosts((current) => current.map((post) => (post.id === updated.id ? updated : post)));
      setSelectedPostId(updated.id);
      lastSavedEditorSignatureRef.current = editorSignature(mode === 'auto' ? editor : editorFromPost(updated));
      setAutoSaveStatus('saved');
      if (mode === 'manual') {
        setEditor(editorFromPost(updated));
      }
    } catch {
      setAutoSaveStatus('dirty');
      setError(mode === 'manual' ? 'Failed to save draft' : 'Failed to auto-save draft');
    } finally {
      if (mode === 'manual') {
        setSaving(false);
      }
    }
  }, [editor, fetchWithAuth, selectedPost]);

  const handleSave = async (): Promise<void> => {
    await persistEditor('manual');
  };

  useEffect(() => {
    if (!selectedPost || loading || saving || publishing) return;
    const signature = editorSignature(editor);
    if (signature === lastSavedEditorSignatureRef.current) return;
    setAutoSaveStatus('dirty');
    const timer = window.setTimeout(() => {
      void persistEditor('auto');
    }, AUTO_SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [editor, loading, persistEditor, publishing, saving, selectedPost]);

  const handlePublish = async (): Promise<void> => {
    if (!selectedPost) return;
    setPublishing(true);
    try {
      setError(null);
      const response = await fetchWithAuth(`/api/cms/posts/${selectedPost.id}/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const updated = await readData<CmsPost>(response);
      setPosts((current) => current.map((post) => (post.id === updated.id ? updated : post)));
      setSelectedPostId(updated.id);
      setEditor(editorFromPost(updated));
    } catch {
      setError('Failed to publish post');
    } finally {
      setPublishing(false);
    }
  };

  const handleSchedule = async (): Promise<void> => {
    if (!selectedPost || !editor.scheduledAt) return;
    setPublishing(true);
    try {
      setError(null);
      const response = await fetchWithAuth(`/api/cms/posts/${selectedPost.id}/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ publishedAt: datetimeLocalToUtc(editor.scheduledAt) }),
      });
      const updated = await readData<CmsPost>(response);
      setPosts((current) => current.map((post) => (post.id === updated.id ? updated : post)));
      setSelectedPostId(updated.id);
      setEditor(editorFromPost(updated));
      await loadRevisions(updated.id);
    } catch {
      setError('Failed to schedule post');
    } finally {
      setPublishing(false);
    }
  };

  const handleArchive = async (): Promise<void> => {
    if (!selectedPost) return;
    setPublishing(true);
    try {
      setError(null);
      const response = await fetchWithAuth(`/api/cms/posts/${selectedPost.id}/archive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const updated = await readData<CmsPost>(response);
      setPosts((current) => current.map((post) => (post.id === updated.id ? updated : post)));
      setSelectedPostId(updated.id);
      setEditor(editorFromPost(updated));
      await loadRevisions(updated.id);
    } catch {
      setError('Failed to archive post');
    } finally {
      setPublishing(false);
    }
  };

  const handleMediaUpload = async (file: File): Promise<void> => {
    setSaving(true);
    try {
      setError(null);
      const formData = new FormData();
      formData.append('file', file);
      const uploadResponse = await fetchWithAuth('/api/uploads', {
        method: 'POST',
        body: formData,
      });
      const upload = await readData<{
        id: string;
        filename: string;
        url: string;
        mimeType: string;
        createdAt: string;
      }>(uploadResponse);
      const mediaResponse = await fetchWithAuth('/api/cms/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uploadId: upload.id,
          altText: upload.filename.replace(/\.[^.]+$/, ''),
          caption: '',
        }),
      });
      const media = await readData<CmsMediaItem>(mediaResponse);
      setMediaItems((current) => [media, ...current.filter((item) => item.id !== media.id)]);
    } catch {
      setError('Failed to upload media');
    } finally {
      setSaving(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="grid gap-4 xl:grid-cols-[240px_minmax(280px,360px)_1fr]">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-96 animate-pulse rounded-lg border bg-muted/30" />
        ))}
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-5">
      <header className="flex flex-col gap-3 border-b pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Inkwell CMS</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            Content studio
          </h1>
        </div>
        <div className="flex min-w-0 flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => void handleNewDraft('post')} disabled={saving}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
            New post
          </Button>
          <Button type="button" variant="outline" onClick={() => void handleNewDraft('page')} disabled={saving}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />}
            New page
          </Button>
          <Button type="button" variant="secondary" onClick={handleSave} disabled={!selectedPost || saving}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Save draft
          </Button>
          <Button type="button" variant="outline" onClick={handleSchedule} disabled={!selectedPost || !editor.scheduledAt || publishing}>
            {publishing ? <Loader2 className="size-4 animate-spin" /> : <CalendarClock className="size-4" />}
            Schedule
          </Button>
          <Button type="button" onClick={handlePublish} disabled={!selectedPost || publishing}>
            {publishing ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            Publish
          </Button>
          <Button type="button" variant="outline" onClick={handleArchive} disabled={!selectedPost || publishing}>
            {publishing ? <Loader2 className="size-4 animate-spin" /> : <Archive className="size-4" />}
            Archive
          </Button>
        </div>
      </header>

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid min-w-0 gap-4 xl:grid-cols-[240px_minmax(280px,360px)_1fr]">
        <ContentTree
          posts={posts}
          categories={categories}
          tags={tags}
          mediaItems={mediaItems}
          editor={editor}
          onCategorySelect={(categoryId) => updateEditor('categoryId', categoryId)}
          onTagToggle={toggleTag}
          onCreateCategory={handleCreateCategory}
          onCreateTag={handleCreateTag}
        />
        <PostList
          posts={posts}
          selectedPostId={selectedPostId}
          search={search}
          draftCount={draftCount}
          mediaCount={mediaItems.length}
          onSearch={(value) => {
            void handleSearch(value);
          }}
          onSelectPost={selectPost}
        />
        <main className="grid min-w-0 gap-4 2xl:grid-cols-[minmax(0,1fr)_320px]">
          <EditorPanel
            selectedPost={selectedPost}
            displayStatus={displayStatus}
            editor={editor}
            categories={categories}
            mediaItems={mediaItems}
            onEditorChange={updateEditor}
          />
          <p className="sr-only" aria-live="polite">
            {autoSaveLabel(autoSaveStatus)}
          </p>
          <aside className="space-y-4">
            <PreviewPanel bodyMarkdown={editor.bodyMarkdown} />
            <RevisionHistory revisions={revisions} />
            <MediaLibrary mediaItems={mediaItems} onUpload={(file) => void handleMediaUpload(file)} />
          </aside>
        </main>
      </div>
    </div>
  );
}

function datetimeLocalToUtc(value: string): string {
  return value.length === 16 ? `${value}:00.000Z` : new Date(value).toISOString();
}

function toSavePayload(editor: EditorState) {
  return {
    title: editor.title,
    excerpt: editor.excerpt,
    bodyMarkdown: editor.bodyMarkdown,
    categoryId: editor.categoryId || null,
    tagIds: editor.tagIds,
    featuredImageUploadId: editor.featuredImageUploadId || null,
    ogImageUploadId: editor.ogImageUploadId || null,
  };
}

function editorSignature(editor: EditorState): string {
  return JSON.stringify(toSavePayload(editor));
}

function autoSaveLabel(status: 'idle' | 'dirty' | 'saving' | 'saved'): string {
  if (status === 'dirty') return 'Unsaved changes';
  if (status === 'saving') return 'Auto-saving';
  if (status === 'saved') return 'Auto-saved';
  return 'Draft unchanged';
}
