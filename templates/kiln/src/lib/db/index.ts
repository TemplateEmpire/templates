import { drizzle } from 'drizzle-orm/postgres-js';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import { env } from '@/lib/env';

const isBuild = process.env.npm_lifecycle_event === 'build' || process.env.NEXT_PHASE === 'phase-production-build';

const client = isBuild
  ? undefined
  : postgres(env.DATABASE_URL, { max: 10 });

const buildTimeDb = new Proxy(
  {},
  {
    get(_target, prop) {
      throw new Error(
        `Database access via db.${String(
          prop,
        )} is disabled during Next.js production build. Move this work into a request handler, server action, or runtime job.`,
      );
    },
  },
) as PostgresJsDatabase<typeof schema>;

export const db: PostgresJsDatabase<typeof schema> = isBuild
  ? buildTimeDb
  : drizzle(client!, { schema });

export async function closeDb() {
  await client?.end({ timeout: 5 });
}

export type AppDatabase = typeof db;

