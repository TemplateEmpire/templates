import { drizzle } from 'drizzle-orm/postgres-js';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import { env } from '@/lib/env';

const isBuild = process.env.npm_lifecycle_event === 'build' || process.env.NEXT_PHASE === 'phase-production-build';

const client = isBuild
  ? undefined
  : postgres(env.DATABASE_URL, { max: 10 });

export const db: PostgresJsDatabase<typeof schema> = isBuild
  ? (null! as PostgresJsDatabase<typeof schema>)
  : drizzle(client!, { schema });

export type AppDatabase = typeof db;

export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.end();
  }
}

export async function closeDb(): Promise<void> {
  await closeDatabase();
}
