import { describe, it, expect, vi } from 'vitest';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const schemaMod = await import('@/lib/db/schema');

  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });

  return { db: testDb };
});

import { GET as healthHandler } from '@/app/health/route';
import { GET as readyHandler } from '@/app/ready/route';

describe('GET /health', () => {
  it('returns 200 with healthy status', async () => {
    const response = await healthHandler();
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.status).toBe('healthy');
    expect(body.timestamp).toBeDefined();
  });
});

describe('GET /ready', () => {
  it('returns 200 when database is connected', async () => {
    const response = await readyHandler();
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.status).toBe('ready');
    expect(body.database).toBe('connected');
  });
});

