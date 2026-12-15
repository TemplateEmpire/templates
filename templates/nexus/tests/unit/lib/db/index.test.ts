import { describe, it, expect } from 'vitest';

describe('database', () => {
  it('creates PostgreSQL connection from DATABASE_URL', async () => {
    // Test-fixture URL - placeholder shape (uppercase USER:PASS) so it doesn't
    // trip secret scanners. The driver doesn't actually connect in this test.
    process.env.DATABASE_URL = 'postgresql://USER:PASS@localhost:5432/template_test';
    const { db } = await import('@/lib/db');
    expect(db).toBeDefined();
  });
});

