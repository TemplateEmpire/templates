import { logger } from '@/lib/logger';
import { postJsonToSafeUrl } from '@/services/integration.security';

type DeletionWebhookEvent = 'account.deletion_requested' | 'account.deletion_completed';

interface SendDeletionWebhookInput {
  userId: string;
  event: DeletionWebhookEvent;
  deletedAt: string;
  hardDeleteScheduledAt?: string;
}

export async function sendDeletionWebhookBestEffort(input: SendDeletionWebhookInput): Promise<void> {
  const url = process.env.DELETION_WEBHOOK_URL;
  if (!url) return;

  try {
    const response = await postJsonToSafeUrl(
      url,
      JSON.stringify(input),
      { 'Content-Type': 'application/json' },
      5000,
    );

    if (response.status < 200 || response.status >= 300) {
      logger.warn(
        { userId: input.userId, event: input.event, status: response.status, statusText: response.statusText },
        'Deletion webhook returned a non-success response',
      );
      return;
    }

    logger.info({ userId: input.userId, event: input.event }, 'Deletion webhook delivered');
  } catch (err) {
    logger.warn(
      { err, userId: input.userId, event: input.event },
      'Deletion webhook delivery failed; continuing deletion flow',
    );
  }
}
