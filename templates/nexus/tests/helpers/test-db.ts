import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import * as schema from '@/lib/db/schema';
import type { AppDatabase } from '@/lib/db';

export async function createTestDb(): Promise<AppDatabase> {
  const client = new PGlite();
  const pgDb = drizzle(client, { schema });
  await migrate(pgDb, { migrationsFolder: './src/lib/db/migrations' });
  return pgDb as unknown as AppDatabase;
}

