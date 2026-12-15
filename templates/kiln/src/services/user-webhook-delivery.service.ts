import { v4 as uuidv4 } from 'uuid';
import { and, eq, isNull } from 'drizzle-orm';
import { db } from '@/lib/db';
import {
  users,
  webhooks,
  webhookEvents,
  webhookDeliveries,
} from '@/lib/db/schema';
import { logger } from '@/lib/logger';
import { decryptSecret, postJsonToSafeUrl, signPayload } from './integration.security';

const USER_WEBHOOK_EVENTS = [
  'subscription.created',
  'subscription.updated',
  'subscription.cancelled',
  'invoice.paid',
  'api_key.created',
  'api_key.revoked',
] as const;

type UserWebhookEventType = (typeof USER_WEBHOOK_EVENTS)[number];

export interface UserWebhookDispatch {
  userId: string;
  eventType: UserWebhookEventType;
  data: Record<string, unknown>;
}

function isUserWebhookEventType(eventType: string): eventType is UserWebhookEventType {
  return USER_WEBHOOK_EVENTS.includes(eventType as UserWebhookEventType);
}

function truncateResponseBody(body: string): string {
  return body.length > 2000 ? `${body.slice(0, 2000)}...` : body;
}

async function deliverOne(dispatch: UserWebhookDispatch) {
  const rows = await db
    .select({
      id: webhooks.id,
      url: webhooks.url,
      encryptedSecret: webhooks.encryptedSecret,
    })
    .from(webhooks)
    .innerJoin(users, eq(users.id, webhooks.userId))
    .innerJoin(webhookEvents, eq(webhookEvents.webhookId, webhooks.id))
    .where(
      and(
        eq(webhooks.userId, dispatch.userId),
        eq(webhooks.active, true),
        isNull(users.deletedAt),
        eq(webhookEvents.eventType, dispatch.eventType),
      ),
    );

  await Promise.all(rows.map((hook) => deliverToHook(hook, dispatch)));
}

async function deliverToHook(
  hook: { id: string; url: string; encryptedSecret: string },
  dispatch: UserWebhookDispatch,
) {
  const deliveredAt = new Date().toISOString();
  const payload = JSON.stringify({
    event: dispatch.eventType,
    data: dispatch.data,
    deliveredAt,
  });

  let responseStatus = 0;
  let responseBody = '';

  try {
    const secret = decryptSecret(hook.encryptedSecret);
    const signature = signPayload(payload, secret);
    const response = await postJsonToSafeUrl(
      hook.url,
      payload,
      {
        'Content-Type': 'application/json',
        'X-Webhook-Event': dispatch.eventType,
        'X-Webhook-Signature': `sha256=${signature}`,
      },
      5000,
    );

    responseStatus = response.status;
    responseBody = truncateResponseBody(response.body);
  } catch (err) {
    logger.warn({ err, webhookId: hook.id }, 'User webhook delivery failed');
    responseBody = err instanceof Error ? err.message : 'Delivery failed';
  }

  await db.insert(webhookDeliveries).values({
    id: uuidv4(),
    webhookId: hook.id,
    eventType: dispatch.eventType,
    payload,
    responseStatus,
    responseBody,
    deliveredAt,
  });
}

export async function deliverUserWebhookEvent(
  userId: string,
  eventType: string,
  data: Record<string, unknown>,
): Promise<void> {
  if (!isUserWebhookEventType(eventType)) return;
  await deliverUserWebhookEvents([{ userId, eventType, data }]);
}

export async function deliverUserWebhookEvents(dispatches: UserWebhookDispatch[]): Promise<void> {
  await Promise.all(
    dispatches.map(async (dispatch) => {
      try {
        await deliverOne(dispatch);
      } catch (err) {
        logger.warn(
          { err, eventType: dispatch.eventType },
          'User webhook dispatch failed before delivery records were written',
        );
      }
    }),
  );
}
