import { describe, it, expect } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { sql } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

describe('schema', () => {
  it('exports Admin Dashboard auth, audit, integration, and admin tables', async () => {
    expect(schema.users).toBeDefined();
    expect(schema.sessions).toBeDefined();
    expect(schema.passwordResets).toBeDefined();
    expect(schema.invitationTokens).toBeDefined();
    expect(schema.auditLog).toBeDefined();
    expect(schema.apiKeys).toBeDefined();
    expect(schema.webhooks).toBeDefined();
    expect(schema.roles).toBeDefined();
    expect(schema.permissions).toBeDefined();
  });

  it('creates the Admin Dashboard table set via migration', { timeout: 30_000 }, async () => {
    const client = new PGlite();
    const db = drizzle(client, { schema });
    await migrate(db, { migrationsFolder: './src/lib/db/migrations' });

    const result = await db.execute(
      sql`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`,
    );
    const tableNames = (result.rows as Array<{ tablename: string }>).map((t) => t.tablename);

    expect(tableNames).toContain('users');
    expect(tableNames).toContain('sessions');
    expect(tableNames).toContain('password_resets');
    expect(tableNames).toContain('invitation_tokens');
    expect(tableNames).toContain('audit_log');
    expect(tableNames).toContain('api_keys');
    expect(tableNames).toContain('webhooks');
    expect(tableNames).toContain('roles');
    expect(tableNames).toContain('permissions');
  });
});
