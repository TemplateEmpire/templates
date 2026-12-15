// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const fetchWithAuth = vi.fn();

vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({
    isLoading: false,
    isAuthenticated: true,
    fetchWithAuth,
    logout: vi.fn(),
  }),
}));

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify({ data }), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

const post = {
  id: 'post-1',
  type: 'post',
  title: 'Editorial Systems',
  slug: 'editorial-systems',
  status: 'draft',
  bodyMarkdown: '# Editorial Systems\n\nStructured content for every channel.',
  excerpt: 'Structured content.',
  categoryId: 'cat-1',
  category: { id: 'cat-1', name: 'Strategy', slug: 'strategy', parentId: null, description: null },
  tags: [{ id: 'tag-1', name: 'CMS', slug: 'cms' }],
  readingTimeMinutes: 1,
  tableOfContents: [{ level: 1, text: 'Editorial Systems', slug: 'editorial-systems' }],
  publishedAt: null,
  scheduledAt: null,
  featuredImageUploadId: null,
  ogImageUploadId: null,
  featuredImage: null,
  ogImage: null,
  createdAt: '2026-04-29T12:00:00.000Z',
  updatedAt: '2026-04-29T12:00:00.000Z',
};

const mediaItem = {
  id: 'media-1',
  uploadId: 'upload-1',
  url: '/api/uploads/file/uploads/author-1/hero.png',
  filename: 'hero.png',
  mimeType: 'image/png',
  altText: 'Hero',
  caption: 'Editorial hero',
  createdAt: '2026-04-29T12:00:00.000Z',
};

const revision = {
  id: 'revision-1',
  postId: 'post-1',
  editorId: 'author-1',
  version: 1,
  title: 'Editorial Systems',
  slug: 'editorial-systems',
  bodyMarkdown: '# Editorial Systems',
  bodyHtml: null,
  status: 'draft',
  snapshot: { excerpt: 'Structured content.' },
  createdAt: '2026-04-29T12:10:00.000Z',
};

function mockApi() {
  fetchWithAuth.mockImplementation(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    if (url === '/api/cms/posts/post-1/revisions' && method === 'GET') {
      return json({ items: [revision] });
    }
    if (url.startsWith('/api/cms/posts') && method === 'GET') {
      return json({ items: [post], hasMore: false });
    }
    if (url === '/api/cms/categories') {
      return json({ items: [post.category] });
    }
    if (url === '/api/cms/tags') {
      return json({ items: post.tags });
    }
    if (url === '/api/uploads' && method === 'POST') {
      return json({
        id: 'upload-new',
        url: '/api/uploads/file/uploads/author-1/new.png',
        mimeType: 'image/png',
        size: 1024,
        filename: 'new.png',
        createdAt: '2026-04-29T12:01:00.000Z',
      }, 201);
    }
    if (url === '/api/cms/media' && method === 'POST') {
      return json({
        id: 'media-new',
        uploadId: 'upload-new',
        url: '/api/uploads/file/uploads/author-1/new.png',
        filename: 'new.png',
        mimeType: 'image/png',
        altText: 'New hero',
        caption: 'Uploaded image',
        createdAt: '2026-04-29T12:01:00.000Z',
      }, 201);
    }
    if (url === '/api/cms/media') {
      return json({
        items: [mediaItem],
      });
    }
    if (url === '/api/cms/posts' && method === 'POST') {
      const body = JSON.parse(String(init?.body ?? '{}')) as { title: string; type?: string };
      return json({
        ...post,
        id: 'post-new',
        type: body.type ?? 'post',
        title: body.title,
        slug: body.title.toLowerCase().replace(/\s+/g, '-'),
      }, 201);
    }
    if (url === '/api/cms/posts/post-1' && method === 'PATCH') {
      const body = JSON.parse(String(init?.body ?? '{}')) as { title: string; bodyMarkdown: string };
      return json({ ...post, title: body.title, bodyMarkdown: body.bodyMarkdown, slug: 'updated-title' });
    }
    if (url === '/api/cms/posts/post-1/publish' && method === 'POST') {
      const body = JSON.parse(String(init?.body ?? '{}')) as { publishedAt?: string };
      const publishedAt = body.publishedAt ?? '2026-04-29T12:30:00.000Z';
      return json({ ...post, status: 'published', publishedAt, scheduledAt: publishedAt });
    }
    if (url === '/api/cms/posts/post-1/archive' && method === 'POST') {
      return json({ ...post, status: 'archived' });
    }
    return json({ error: 'not mocked' }, 404);
  });
}

describe('<CmsAdminConsole>', () => {
  afterEach(() => {
    cleanup();
    fetchWithAuth.mockReset();
    vi.useRealTimers();
  });

  it('renders the content tree, post list, editor, and media library', async () => {
    mockApi();
    const { CmsAdminConsole } = await import('@/components/cms/CmsAdminConsole');
    render(<CmsAdminConsole />);

    expect(await screen.findByRole('heading', { name: 'Content studio' })).toBeInTheDocument();
    expect(screen.getByLabelText('Posts 1')).toBeInTheDocument();
    expect(screen.getByLabelText('Categories 1')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Content entries' })).getByText('Editorial Systems')).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveValue('Editorial Systems');
    expect(screen.getByText('Live preview')).toBeInTheDocument();
    expect(screen.getByText('hero.png')).toBeInTheDocument();
  });

  it('searches posts with the typed query', async () => {
    mockApi();
    const { CmsAdminConsole } = await import('@/components/cms/CmsAdminConsole');
    render(<CmsAdminConsole />);
    await within(await screen.findByRole('region', { name: 'Content entries' })).findByText('Editorial Systems');

    fireEvent.change(screen.getByPlaceholderText('Search content'), {
      target: { value: 'systems' },
    });

    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledWith('/api/cms/posts?search=systems');
    });
  });

  it('creates a new post draft from the toolbar', async () => {
    mockApi();
    const { CmsAdminConsole } = await import('@/components/cms/CmsAdminConsole');
    render(<CmsAdminConsole />);
    await within(await screen.findByRole('region', { name: 'Content entries' })).findByText('Editorial Systems');

    fireEvent.click(screen.getByRole('button', { name: 'New post' }));

    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledWith(
        '/api/cms/posts',
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('Untitled draft'),
        }),
      );
    });
    expect(await screen.findByDisplayValue('Untitled draft')).toBeInTheDocument();
  });

  it('creates a new static page from the toolbar', async () => {
    mockApi();
    const { CmsAdminConsole } = await import('@/components/cms/CmsAdminConsole');
    render(<CmsAdminConsole />);
    await within(await screen.findByRole('region', { name: 'Content entries' })).findByText('Editorial Systems');

    fireEvent.click(screen.getByRole('button', { name: 'New page' }));

    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledWith(
        '/api/cms/posts',
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('"type":"page"'),
        }),
      );
    });
  });

  it('saves editor changes with category and tags', async () => {
    mockApi();
    const { CmsAdminConsole } = await import('@/components/cms/CmsAdminConsole');
    render(<CmsAdminConsole />);
    await screen.findByLabelText('Title');

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Updated Title' } });
    fireEvent.change(screen.getByLabelText('Markdown body'), {
      target: { value: '# Updated\n\nFresh body.' },
    });
    fireEvent.change(screen.getByLabelText('Featured image'), {
      target: { value: 'upload-1' },
    });
    fireEvent.change(screen.getByLabelText('Social image'), {
      target: { value: 'upload-1' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));

    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledWith(
        '/api/cms/posts/post-1',
        expect.objectContaining({
          method: 'PATCH',
          body: expect.stringContaining('Updated Title'),
        }),
      );
    });
    const saveCall = fetchWithAuth.mock.calls.find(([url, init]) =>
      url === '/api/cms/posts/post-1' && (init as RequestInit | undefined)?.method === 'PATCH'
    );
    expect(String(saveCall?.[1]?.body)).toContain('"featuredImageUploadId":"upload-1"');
    expect(String(saveCall?.[1]?.body)).toContain('"ogImageUploadId":"upload-1"');
    expect(screen.getByLabelText('Title')).toHaveValue('Updated Title');
  });

  it('auto-saves draft edits after the editor debounce', async () => {
    mockApi();
    const { CmsAdminConsole } = await import('@/components/cms/CmsAdminConsole');
    render(<CmsAdminConsole />);
    await screen.findByLabelText('Markdown body');
    vi.useFakeTimers();

    fireEvent.change(screen.getByLabelText('Markdown body'), {
      target: { value: '# Auto Saved\n\nDraft body.' },
    });
    await vi.advanceTimersByTimeAsync(1200);
    await vi.advanceTimersByTimeAsync(0);

    expect(fetchWithAuth).toHaveBeenCalledWith(
      '/api/cms/posts/post-1',
      expect.objectContaining({
        method: 'PATCH',
        body: expect.stringContaining('Auto Saved'),
      }),
    );
    expect(screen.getByText('Auto-saved')).toBeInTheDocument();
  });

  it('uploads an image into the CMS media library', async () => {
    mockApi();
    const { CmsAdminConsole } = await import('@/components/cms/CmsAdminConsole');
    render(<CmsAdminConsole />);
    await screen.findByText('hero.png');

    fireEvent.change(screen.getByLabelText('Upload media'), {
      target: {
        files: [new File(['image-bytes'], 'new.png', { type: 'image/png' })],
      },
    });

    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledWith('/api/uploads', expect.objectContaining({
        method: 'POST',
      }));
      expect(fetchWithAuth).toHaveBeenCalledWith('/api/cms/media', expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining('upload-new'),
      }));
    });
    expect(await screen.findByText('new.png')).toBeInTheDocument();
  });

  it('publishes the selected post', async () => {
    mockApi();
    const { CmsAdminConsole } = await import('@/components/cms/CmsAdminConsole');
    render(<CmsAdminConsole />);
    await within(await screen.findByRole('region', { name: 'Content entries' })).findByText('Editorial Systems');

    fireEvent.click(screen.getByRole('button', { name: 'Publish' }));

    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledWith(
        '/api/cms/posts/post-1/publish',
        expect.objectContaining({ method: 'POST' }),
      );
    });
    const statusPanel = screen.getByTestId('cms-editor-status');
    expect(within(statusPanel).getByText('published')).toBeInTheDocument();
  });

  it('schedules the selected post for a future publish time', async () => {
    mockApi();
    const { CmsAdminConsole } = await import('@/components/cms/CmsAdminConsole');
    render(<CmsAdminConsole />);
    await screen.findByLabelText('Schedule publish time');

    fireEvent.change(screen.getByLabelText('Schedule publish time'), {
      target: { value: '2036-05-01T09:30' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Schedule' }));

    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledWith(
        '/api/cms/posts/post-1/publish',
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('2036-05-01T09:30:00.000Z'),
        }),
      );
    });
    expect(within(screen.getByTestId('cms-editor-status')).getByText('scheduled')).toBeInTheDocument();
  });

  it('archives posts and shows revision history', async () => {
    mockApi();
    const { CmsAdminConsole } = await import('@/components/cms/CmsAdminConsole');
    render(<CmsAdminConsole />);
    await screen.findByText('Version 1');

    fireEvent.click(screen.getByRole('button', { name: 'Archive' }));

    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledWith(
        '/api/cms/posts/post-1/archive',
        expect.objectContaining({ method: 'POST' }),
      );
    });
    expect(within(screen.getByTestId('cms-editor-status')).getByText('archived')).toBeInTheDocument();
  });
});
