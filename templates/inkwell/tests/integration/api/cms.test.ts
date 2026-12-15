// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const schemaMod = await import('@/lib/db/schema');
  const pathMod = await import('path');
  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, {
    migrationsFolder: pathMod.resolve(process.cwd(), 'src/lib/db/migrations'),
  });
  return { db: testDb };
});

const sessionRef: { current: { userId: string; role: string } | null } = {
  current: { userId: 'admin-1', role: 'admin' },
};

vi.mock('@/lib/auth/get-session', async () => {
  const errors = await import('@/lib/errors');
  return {
    getSession: vi.fn(async () => sessionRef.current),
    requireSession: vi.fn(async () => {
      if (!sessionRef.current) throw new errors.UnauthorizedError('Authentication required');
      return sessionRef.current;
    }),
    requireAdmin: vi.fn(async () => {
      if (!sessionRef.current) throw new errors.UnauthorizedError('Authentication required');
      if (sessionRef.current.role !== 'admin') throw new errors.ForbiddenError('Admin access required');
      return sessionRef.current;
    }),
  };
});

vi.mock('@/lib/rate-limit', async () => {
  const actual = await vi.importActual<typeof import('@/lib/rate-limit')>('@/lib/rate-limit');
  return { ...actual, rateLimitResponse: vi.fn(async () => null) };
});

import { db } from '@/lib/db';

const now = '2026-04-29T12:00:00.000Z';

function jsonRequest(url: string, body?: unknown, method = 'POST') {
  return new Request(url, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }) as unknown as import('next/server').NextRequest;
}

async function seedUsers() {
  await db.insert(schema.users).values([
    {
      id: 'admin-1',
      email: 'admin@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Admin Author',
      role: 'admin',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'user-1',
      email: 'user@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Reader',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    },
  ]);
}

async function resetCmsTables() {
  await db.delete(schema.cmsPostViews);
  await db.delete(schema.cmsComments);
  await db.delete(schema.cmsPostTags);
  await db.delete(schema.cmsPostRevisions);
  await db.delete(schema.cmsMediaItems);
  await db.delete(schema.cmsPosts);
  await db.delete(schema.cmsTags);
  await db.delete(schema.cmsCategories);
  await db.delete(schema.uploads);
  await db.delete(schema.users);
}

describe('/api/cms and /api/blog', () => {
  beforeEach(async () => {
    await resetCmsTables();
    await seedUsers();
    sessionRef.current = { userId: 'admin-1', role: 'admin' };
  });

  it('creates and lists CMS taxonomy through admin routes', async () => {
    const categoriesRoute = await import('@/app/api/cms/categories/route');
    const tagsRoute = await import('@/app/api/cms/tags/route');

    const categoryResponse = await categoriesRoute.POST(jsonRequest('http://localhost/api/cms/categories', {
      name: 'Editorial Notes',
    }));
    expect(categoryResponse.status).toBe(201);
    const categoryJson = (await categoryResponse.json()) as { data: { slug: string } };
    expect(categoryJson.data.slug).toBe('editorial-notes');

    const tagResponse = await tagsRoute.POST(jsonRequest('http://localhost/api/cms/tags', {
      name: 'Next.js',
    }));
    expect(tagResponse.status).toBe(201);

    const listResponse = await categoriesRoute.GET(
      new Request('http://localhost/api/cms/categories') as unknown as import('next/server').NextRequest,
    );
    const listJson = (await listResponse.json()) as { data: { items: Array<{ name: string }> } };
    expect(listJson.data.items).toEqual([{ id: expect.any(String), parentId: null, name: 'Editorial Notes', slug: 'editorial-notes', description: null }]);
  });

  it('rejects non-admin post creation', async () => {
    const postsRoute = await import('@/app/api/cms/posts/route');
    sessionRef.current = { userId: 'user-1', role: 'user' };

    const response = await postsRoute.POST(jsonRequest('http://localhost/api/cms/posts', {
      title: 'Forbidden',
      bodyMarkdown: '# No',
    }));

    expect(response.status).toBe(403);
  });

  it('creates, updates, publishes, and reads a post publicly', async () => {
    const categoriesRoute = await import('@/app/api/cms/categories/route');
    const tagsRoute = await import('@/app/api/cms/tags/route');
    const postsRoute = await import('@/app/api/cms/posts/route');

    const categoryResponse = await categoriesRoute.POST(jsonRequest('http://localhost/api/cms/categories', {
      name: 'Engineering',
    }));
    const category = (await categoryResponse.json()) as { data: { id: string } };

    const tagResponse = await tagsRoute.POST(jsonRequest('http://localhost/api/cms/tags', {
      name: 'CMS',
    }));
    const tag = (await tagResponse.json()) as { data: { id: string } };

    const createResponse = await postsRoute.POST(jsonRequest('http://localhost/api/cms/posts', {
      title: 'Draft API Post',
      bodyMarkdown: '# Draft\n\nAPI body',
      categoryId: category.data.id,
      tagIds: [tag.data.id],
    }));
    expect(createResponse.status).toBe(201);
    const created = (await createResponse.json()) as { data: { id: string; slug: string; status: string } };
    expect(created.data).toMatchObject({ slug: 'draft-api-post', status: 'draft' });

    const postRoute = await import('@/app/api/cms/posts/[id]/route');
    const updateResponse = await postRoute.PATCH(
      jsonRequest(`http://localhost/api/cms/posts/${created.data.id}`, {
        title: 'Published API Post',
        bodyMarkdown: '# Published\n\nUpdated body',
      }, 'PATCH'),
      { params: Promise.resolve({ id: created.data.id }) },
    );
    expect(updateResponse.status).toBe(200);

    const publishRoute = await import('@/app/api/cms/posts/[id]/publish/route');
    const publishResponse = await publishRoute.POST(
      jsonRequest(`http://localhost/api/cms/posts/${created.data.id}/publish`, {
        publishedAt: now,
      }),
      { params: Promise.resolve({ id: created.data.id }) },
    );
    expect(publishResponse.status).toBe(200);

    const blogPostRoute = await import('@/app/api/blog/[slug]/route');
    const publicResponse = await blogPostRoute.GET(
      new Request('http://localhost/api/blog/published-api-post') as unknown as import('next/server').NextRequest,
      { params: Promise.resolve({ slug: 'published-api-post' }) },
    );
    expect(publicResponse.status).toBe(200);
    const publicJson = (await publicResponse.json()) as { data: { title: string; tags: Array<{ name: string }> } };
    expect(publicJson.data.title).toBe('Published API Post');
    expect(publicJson.data.tags.map((t) => t.name)).toEqual(['CMS']);

    const views = await db.select().from(schema.cmsPostViews);
    expect(views).toHaveLength(1);
  });

  it('returns 400 for invalid CMS post payloads', async () => {
    const postsRoute = await import('@/app/api/cms/posts/route');
    const response = await postsRoute.POST(jsonRequest('http://localhost/api/cms/posts', {
      title: '',
      bodyMarkdown: '',
    }));
    const json = (await response.json()) as { error: { code: string; details: Array<{ field: string }> } };

    expect(response.status).toBe(400);
    expect(json.error.code).toBe('VALIDATION_ERROR');
    expect(json.error.details.map((d) => d.field)).toContain('title');
  });

  it('wraps an existing upload through the CMS media route', async () => {
    await db.insert(schema.uploads).values({
      id: '11111111-1111-4111-8111-111111111111',
      userId: 'admin-1',
      filename: 'hero.png',
      mimeType: 'image/png',
      size: 4096,
      storageKey: 'uploads/admin-1/hero.png',
      storageProvider: 'local',
      createdAt: now,
    });

    const mediaRoute = await import('@/app/api/cms/media/route');
    const createResponse = await mediaRoute.POST(jsonRequest('http://localhost/api/cms/media', {
      uploadId: '11111111-1111-4111-8111-111111111111',
      altText: 'Hero',
      caption: 'Editorial hero',
    }));
    expect(createResponse.status).toBe(201);

    const listResponse = await mediaRoute.GET(
      new Request('http://localhost/api/cms/media') as unknown as import('next/server').NextRequest,
    );
    const listJson = (await listResponse.json()) as { data: { items: Array<{ filename: string }> } };
    expect(listJson.data.items).toHaveLength(1);
    expect(listJson.data.items[0]!.filename).toBe('hero.png');
  });

  it('documents CMS and public blog endpoints in the OpenAPI spec', async () => {
    const { openApiSpec } = await import('@/app/api/docs/openapi-spec');

    expect(openApiSpec.paths).toHaveProperty('/api/cms/posts');
    expect(openApiSpec.paths).toHaveProperty('/api/cms/posts/{id}/publish');
    expect(openApiSpec.paths).toHaveProperty('/api/blog/{slug}');
    expect(openApiSpec.tags.map((tag) => tag.name)).toContain('CMS');
    expect(openApiSpec.tags.map((tag) => tag.name)).toContain('Blog');
  });
});
