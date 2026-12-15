import { closeDb } from '@/lib/db';
import { logger } from '@/lib/logger';
import { restoreAccountDeletion } from '@/services/account-deletion.service';

async function main(): Promise<void> {
  const userId = process.argv[2]?.trim();
  if (!userId) {
    throw new Error('Usage: pnpm account:restore <userId>');
  }

  await restoreAccountDeletion({
    userId,
    actorId: 'support-cli',
    userAgent: 'support-cli',
  });
  logger.info({ userId }, 'Account deletion restored');
}

main()
  .catch((err: unknown) => {
    logger.error({ err }, 'Account restore failed');
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb().catch((err: unknown) => {
      logger.error({ err }, 'Failed to close database connection');
      process.exitCode = 1;
    });
  });
