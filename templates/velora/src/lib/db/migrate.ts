import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { closeDb, db } from './index';
import { logger } from '@/lib/logger';

async function runMigrations() {
  try {
    await migrate(db, { migrationsFolder: './src/lib/db/migrations' });
    logger.info('Migrations complete');
  } catch (err) {
    logger.error({ err }, 'Migration failed');
    process.exitCode = 1;
  } finally {
    await closeDb();
  }
}

runMigrations();
