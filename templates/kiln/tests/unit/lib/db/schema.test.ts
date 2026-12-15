import { describe, it, expect } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { sql } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

describe('schema', () => {
  it('exports all 7 base tables', async () => {
    expect(schema.users).toBeDefined();
    expect(schema.sessions).toBeDefined();
    expect(schema.oauthAccounts).toBeDefined();
    expect(schema.emailVerifications).toBeDefined();
    expect(schema.passwordResets).toBeDefined();
    expect(schema.magicLinks).toBeDefined();
    expect(schema.auditLog).toBeDefined();
  });

  it('creates all tables via migration', { timeout: 30_000 }, async () => {
    const client = new PGlite();
    const db = drizzle(client, { schema });
    await migrate(db, { migrationsFolder: './src/lib/db/migrations' });

    const result = await db.execute(
      sql`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`,
    );
    const tableNames = (result.rows as Array<{ tablename: string }>).map((t) => t.tablename);

    expect(tableNames).toContain('users');
    expect(tableNames).toContain('sessions');
    expect(tableNames).toContain('oauth_accounts');
    expect(tableNames).toContain('email_verifications');
    expect(tableNames).toContain('password_resets');
    expect(tableNames).toContain('magic_links');
    expect(tableNames).toContain('audit_log');
  });

  it('indexes expiring auth-token tables for cleanup jobs', { timeout: 30_000 }, async () => {
    const client = new PGlite();
    const db = drizzle(client, { schema });
    await migrate(db, { migrationsFolder: './src/lib/db/migrations' });

    const result = await db.execute(sql`
      SELECT indexname
      FROM pg_indexes
      WHERE schemaname = 'public'
        AND indexname IN (
          'idx_email_verifications_expires_at',
          'idx_password_resets_expires_at',
          'idx_magic_links_expires_at'
        )
    `);
    const indexNames = (result.rows as Array<{ indexname: string }>).map((row) => row.indexname);

    expect(indexNames).toEqual(
      expect.arrayContaining([
        'idx_email_verifications_expires_at',
        'idx_password_resets_expires_at',
        'idx_magic_links_expires_at',
      ]),
    );
  });
});
