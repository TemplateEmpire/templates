import { loadEnvConfig } from '@next/env';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { logger } from '@/lib/logger';

async function runMigrations() {
  let closeDatabase: (() => Promise<void>) | undefined;

  try {
    loadEnvConfig(process.cwd());
    const databaseModule = await import('./index');
    closeDatabase = databaseModule.closeDatabase;
    const { db } = databaseModule;
    await migrate(db, { migrationsFolder: './src/lib/db/migrations' });
    logger.info('Migrations complete');
  } catch (err) {
    logger.error({ err }, 'Migration failed');
    process.exitCode = 1;
  } finally {
    await closeDatabase?.();
  }
}

runMigrations();
