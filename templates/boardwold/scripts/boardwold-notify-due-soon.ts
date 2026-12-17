import { createDueSoonTaskNotifications } from '@/services/boardwold.service';
import { logger } from '@/lib/logger';
import { closeDb } from '@/lib/db';

async function main() {
  try {
    const result = await createDueSoonTaskNotifications();
    logger.info(result, 'Boardwold due-soon notification sweep complete');
  } catch (error) {
    logger.error({ err: error }, 'Boardwold due-soon notification sweep failed');
    process.exitCode = 1;
  }
}

async function run(): Promise<void> {
  try {
    await main();
  } finally {
    await closeDb().catch((error: unknown) => {
      logger.warn({ err: error }, 'Boardwold due-soon database close failed');
    });
  }
}

void run();
