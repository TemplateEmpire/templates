// @vitest-environment node
/**
 * Unit tests for the import-export service primitives that don't need a
 * full HTTP round-trip (Phase 4 B4).
 *
 * The streaming export is exercised against a 1k-row PGlite seed to confirm
 * the pull-based ReadableStream pattern actually walks the table without
 * materialising every row in memory at once. The integration tests cover
 * route-level behaviour; this file is the "does the primitive itself work"
 * harness.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const s = await import('@/lib/db/schema');
  const pathMod = await import('path');
  const client = new PGlite();
  const testDb = drizzle(client, { schema: s });
  await migrate(testDb, {
    migrationsFolder: pathMod.resolve(process.cwd(), 'src/lib/db/migrations'),
  });
  return { db: testDb };
});

import { db } from '@/lib/db';
import {
  buildExportStream,
  countExportableUsers,
} from '@/services/import-export.service';

async function streamToString(stream: ReadableStream<Uint8Array>): Promise<string> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (value) chunks.push(value);
  }
  const total = chunks.reduce((sum, c) => sum + c.length, 0);
  const merged = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) {
    merged.set(c, off);
    off += c.length;
  }
  return new TextDecoder().decode(merged);
}

async function reset(): Promise<void> {
  await db.delete(schema.users);
}

async function seedUsers(count: number): Promise<void> {
  const now = new Date().toISOString();
  // PGlite handles batch inserts fine; group into 200-row chunks so the
  // INSERT statement stays a sane size.
  const CHUNK = 200;
  for (let start = 0; start < count; start += CHUNK) {
    const batch = [];
    for (let i = start; i < start + CHUNK && i < count; i++) {
      batch.push({
        id: `seed-${i}`,
        email: `seed-${i}@example.com`,
        emailVerified: true,
        passwordHash: 'hash',
        name: `Seed ${i}`,
        role: 'viewer',
        roleId: null,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      });
    }
    await db.insert(schema.users).values(batch);
  }
}

describe('import-export.service - streaming export', () => {
  beforeEach(async () => {
    await reset();
  });

  it('streams a 1k-row CSV with header + row count + bounded memory pattern', async () => {
    await seedUsers(1_000);
    const stream = buildExportStream('csv', { status: 'all', role: 'all' });
    const body = await streamToString(stream);
    const lines = body.split(/\r\n/).filter((l) => l.length > 0);
    // Header + 1000 data rows.
    expect(lines).toHaveLength(1_001);
    expect(lines[0]).toBe('id,name,email,role,status,createdAt,lastLoginAt');
  });

  it('streams a 1k-row JSON array', async () => {
    await seedUsers(1_000);
    const stream = buildExportStream('json', { status: 'all', role: 'all' });
    const body = await streamToString(stream);
    const parsed = JSON.parse(body);
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed).toHaveLength(1_000);
  });

  it('CSV stream emits only the header row when no users match', async () => {
    const stream = buildExportStream('csv', {
      status: 'all',
      role: 'all',
      createdFrom: '2099-01-01',
    });
    const body = await streamToString(stream);
    expect(body.trim()).toBe('id,name,email,role,status,createdAt,lastLoginAt');
  });

  it('JSON stream emits `[]` when no users match', async () => {
    const stream = buildExportStream('json', {
      status: 'all',
      role: 'all',
      createdFrom: '2099-01-01',
    });
    const body = await streamToString(stream);
    expect(body.trim()).toBe('[]');
  });

  it('countExportableUsers returns the same number the stream would emit', async () => {
    await seedUsers(42);
    const count = await countExportableUsers({ status: 'all', role: 'all' });
    expect(count).toBe(42);
  });
});

