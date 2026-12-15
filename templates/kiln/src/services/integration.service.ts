import { v4 as uuidv4 } from 'uuid';
import { createHash, randomBytes } from 'crypto';
import { db } from '@/lib/db';
import {
  apiKeys,
  webhooks,
  webhookEvents,
  webhookDeliveries,
} from '@/lib/db/schema';
import { eq, and, sql, count, isNull } from 'drizzle-orm';
import { NotFoundError, PaymentRequiredError, AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';
import { getBillingEntitlements } from '@/lib/billing/billing-entitlements';
import {
  isUrlSafe,
  sha256,
  encryptSecret,
  decryptSecret,
  signPayload,
  postJsonToSafeUrl,
} from './integration.security';
import type { AppDatabase } from '@/lib/db';

type TransactionCallback = Parameters<AppDatabase['transaction']>[0];
type IntegrationTransaction = Parameters<TransactionCallback>[0];

// SSRF protection + webhook secret encryption helpers live in
// integration.security.ts so quota, delivery, and storage logic stay readable.

export function webhookLogMeta(url: string): { webhookOrigin: string; webhookUrlHash: string } {
  let webhookOrigin = 'invalid-url';
  try {
    webhookOrigin = new URL(url).origin;
  } catch {
    // Keep the raw URL out of logs even when developer input is malformed.
  }
  return {
    webhookOrigin,
    webhookUrlHash: createHash('sha256').update(url).digest('hex').slice(0, 16),
  };
}

async function lockUserForQuota(tx: IntegrationTransaction, userId: string): Promise<void> {
  await tx.execute(sql`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`);
}

async function getActivePlanLimits(tx: IntegrationTransaction, userId: string) {
  const { limits } = await getBillingEntitlements(userId, tx);
  return limits;
}

async function assertActiveWebhookQuota(tx: IntegrationTransaction, userId: string): Promise<void> {
  await lockUserForQuota(tx, userId);

  const limits = await getActivePlanLimits(tx, userId);
  const maxWebhooks = limits.webhooks ?? 0;
  const [existingCount] = await tx
    .select({ count: count() })
    .from(webhooks)
    .where(and(eq(webhooks.userId, userId), eq(webhooks.active, true)))
    .limit(1);

  if ((existingCount?.count ?? 0) >= maxWebhooks) {
    throw new PaymentRequiredError(
      'PLAN_LIMIT_REACHED',
      `Your plan allows a maximum of ${maxWebhooks} webhooks`,
    );
  }
}

// ─── API Keys ───────────────────────────────────────────

export async function listApiKeys(userId: string): Promise<{
  keys: {
    id: string;
    name: string;
    prefix: string;
    lastUsedAt: string | null;
    revokedAt: string | null;
    createdAt: string;
  }[];
}> {
  const keys = await db
    .select({
      id: apiKeys.id,
      name: apiKeys.name,
      prefix: apiKeys.keyPrefix,
      lastUsedAt: apiKeys.lastUsedAt,
      revokedAt: apiKeys.revokedAt,
      createdAt: apiKeys.createdAt,
    })
    .from(apiKeys)
    .where(eq(apiKeys.userId, userId))
    .orderBy(sql`${apiKeys.createdAt} DESC`);

  return { keys };
}

export async function createApiKey(userId: string, name: string): Promise<{
  id: string;
  name: string;
  key: string;
  prefix: string;
  createdAt: string;
}> {
  const keyPrefix = SITE_CONFIG.apiKeys.prefix || 'app_live_';
  const rawKey = `${keyPrefix}${randomBytes(16).toString('hex')}`;
  const prefix = rawKey.slice(0, 16);
  const keyHash = sha256(rawKey);
  const id = uuidv4();
  const now = new Date().toISOString();

  // Wrap count check + insert in a transaction to avoid TOCTOU race
  await db.transaction(async (tx) => {
    await lockUserForQuota(tx, userId);

    // Check plan limit — applies to all users (free tier gets 1 key by default)
    const limits = await getActivePlanLimits(tx, userId);
    const maxKeys = limits.apiKeys ?? 1;

    const [activeCount] = await tx
      .select({ count: count() })
      .from(apiKeys)
      .where(and(eq(apiKeys.userId, userId), isNull(apiKeys.revokedAt)))
      .limit(1);

    if ((activeCount?.count ?? 0) >= maxKeys) {
      throw new PaymentRequiredError(
        'PLAN_LIMIT_REACHED',
        `Your plan allows a maximum of ${maxKeys} API keys`,
      );
    }

    await tx
      .insert(apiKeys)
      .values({ id, userId, name, keyPrefix: prefix, keyHash, createdAt: now });
  });

  // Return the full key ONLY in this response
  return { id, name, key: rawKey, prefix, createdAt: now };
}

export async function revokeApiKey(userId: string, keyId: string): Promise<void> {
  const [key] = await db
    .select({ id: apiKeys.id })
    .from(apiKeys)
    .where(and(eq(apiKeys.id, keyId), eq(apiKeys.userId, userId)))
    .limit(1);

  if (!key) {
    throw new NotFoundError('API key', keyId);
  }

  await db
    .update(apiKeys)
    .set({ revokedAt: new Date().toISOString() })
    .where(eq(apiKeys.id, keyId));
}

// ─── Webhooks ───────────────────────────────────────────

export async function listWebhooks(userId: string): Promise<{
  webhooks: {
    id: string;
    url: string;
    events: string[];
    active: boolean;
    createdAt: string;
  }[];
}> {
  // Single query with LEFT JOIN to avoid N+1
  const rows = await db
    .select({
      id: webhooks.id,
      url: webhooks.url,
      active: webhooks.active,
      createdAt: webhooks.createdAt,
      eventType: webhookEvents.eventType,
    })
    .from(webhooks)
    .leftJoin(webhookEvents, eq(webhookEvents.webhookId, webhooks.id))
    .where(eq(webhooks.userId, userId))
    .orderBy(sql`${webhooks.createdAt} DESC`);

  // Group events by webhook
  const hookMap = new Map<
    string,
    { id: string; url: string; events: string[]; active: boolean; createdAt: string }
  >();
  for (const row of rows) {
    if (!hookMap.has(row.id)) {
      hookMap.set(row.id, {
        id: row.id,
        url: row.url,
        events: [],
        active: row.active,
        createdAt: row.createdAt,
      });
    }
    if (row.eventType) {
      hookMap.get(row.id)!.events.push(row.eventType);
    }
  }

  return { webhooks: Array.from(hookMap.values()) };
}

export async function createWebhook(userId: string, url: string, events: string[]): Promise<{
  id: string;
  url: string;
  events: string[];
  secret: string;
  active: boolean;
  createdAt: string;
}> {
  if (!(await isUrlSafe(url))) {
    throw new AppError('INVALID_URL', 'Webhook URL must be a public HTTP(S) endpoint', 400);
  }

  const id = uuidv4();
  const secret = `whsec_${randomBytes(24).toString('hex')}`;
  const encryptedSecret = encryptSecret(secret);
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    await assertActiveWebhookQuota(tx, userId);

    await tx
      .insert(webhooks)
      .values({ id, userId, url, encryptedSecret, active: true, createdAt: now, updatedAt: now });

    if (events.length > 0) {
      await tx
        .insert(webhookEvents)
        .values(events.map((eventType) => ({ webhookId: id, eventType })));
    }
  });

  return { id, url, events, secret, active: true, createdAt: now };
}

export async function updateWebhook(
  userId: string,
  webhookId: string,
  data: { url?: string; events?: string[]; active?: boolean },
): Promise<{
  id: string;
  url: string;
  events: string[];
  active: boolean;
  createdAt: string;
}> {
  const [hook] = await db
    .select()
    .from(webhooks)
    .where(and(eq(webhooks.id, webhookId), eq(webhooks.userId, userId)))
    .limit(1);

  if (!hook) {
    throw new NotFoundError('Webhook', webhookId);
  }

  if (data.url !== undefined && !(await isUrlSafe(data.url))) {
    throw new AppError('INVALID_URL', 'Webhook URL must be a public HTTP(S) endpoint', 400);
  }

  const now = new Date().toISOString();
  const updates: Record<string, unknown> = { updatedAt: now };
  if (data.url !== undefined) updates.url = data.url;
  if (data.active !== undefined) updates.active = data.active;

  await db.transaction(async (tx) => {
    if (data.active === true && hook.active === false) {
      await assertActiveWebhookQuota(tx, userId);
    }

    await tx.update(webhooks).set(updates).where(eq(webhooks.id, webhookId));

    if (data.events) {
      await tx.delete(webhookEvents).where(eq(webhookEvents.webhookId, webhookId));
      if (data.events.length > 0) {
        await tx
          .insert(webhookEvents)
          .values(data.events.map((eventType) => ({ webhookId, eventType })));
      }
    }
  });

  const events = await db
    .select({ eventType: webhookEvents.eventType })
    .from(webhookEvents)
    .where(eq(webhookEvents.webhookId, webhookId));

  return {
    id: webhookId,
    url: data.url ?? hook.url,
    events: events.map((e) => e.eventType),
    active: data.active ?? hook.active,
    createdAt: hook.createdAt,
  };
}

export async function deleteWebhook(userId: string, webhookId: string): Promise<void> {
  const [hook] = await db
    .select({ id: webhooks.id })
    .from(webhooks)
    .where(and(eq(webhooks.id, webhookId), eq(webhooks.userId, userId)))
    .limit(1);

  if (!hook) {
    throw new NotFoundError('Webhook', webhookId);
  }

  // Cascade deletes events and deliveries
  await db.delete(webhooks).where(eq(webhooks.id, webhookId));
}

export async function getWebhookDeliveries(
  userId: string,
  webhookId: string,
  limit: number,
  cursor?: string,
): Promise<{
  deliveries: {
    id: string;
    eventType: string;
    responseStatus: number | null;
    deliveredAt: string;
  }[];
  meta: { hasMore: boolean; nextCursor: string | undefined };
}> {
  // Verify ownership
  const [hook] = await db
    .select({ id: webhooks.id })
    .from(webhooks)
    .where(and(eq(webhooks.id, webhookId), eq(webhooks.userId, userId)))
    .limit(1);

  if (!hook) {
    throw new NotFoundError('Webhook', webhookId);
  }

  const conditions = [eq(webhookDeliveries.webhookId, webhookId)];
  if (cursor) {
    const separatorIdx = cursor.indexOf('|');
    if (separatorIdx > 0) {
      const cursorDate = cursor.slice(0, separatorIdx);
      const cursorId = cursor.slice(separatorIdx + 1);
      conditions.push(
        sql`(${webhookDeliveries.deliveredAt} < ${cursorDate} OR (${webhookDeliveries.deliveredAt} = ${cursorDate} AND ${webhookDeliveries.id} < ${cursorId}))`,
      );
    }
  }

  const items = await db
    .select({
      id: webhookDeliveries.id,
      eventType: webhookDeliveries.eventType,
      responseStatus: webhookDeliveries.responseStatus,
      deliveredAt: webhookDeliveries.deliveredAt,
    })
    .from(webhookDeliveries)
    .where(and(...conditions))
    .orderBy(sql`${webhookDeliveries.deliveredAt} DESC, ${webhookDeliveries.id} DESC`)
    .limit(limit + 1);

  const hasMore = items.length > limit;
  if (hasMore) items.pop();

  const lastItem = hasMore && items.length > 0 ? items[items.length - 1]! : null;

  return {
    deliveries: items,
    meta: {
      hasMore,
      nextCursor: lastItem ? `${lastItem.deliveredAt}|${lastItem.id}` : undefined,
    },
  };
}

export async function testWebhook(userId: string, webhookId: string): Promise<{
  signed: boolean;
  responseStatus: number;
  responseBody: string;
  deliveredAt: string;
}> {
  const [hook] = await db
    .select()
    .from(webhooks)
    .where(and(eq(webhooks.id, webhookId), eq(webhooks.userId, userId)))
    .limit(1);

  if (!hook) {
    throw new NotFoundError('Webhook', webhookId);
  }

  if (!(await isUrlSafe(hook.url))) {
    throw new AppError('INVALID_URL', 'Webhook URL must be a public HTTP(S) endpoint', 400);
  }

  const testPayload = {
    event: 'webhook.test',
    data: {
      message: 'Test webhook delivery with HMAC signature verification',
      timestamp: new Date().toISOString(),
    },
  };

  const now = new Date().toISOString();
  let responseStatus = 0;
  let responseBody = '';

  const payloadStr = JSON.stringify(testPayload);

  // Decrypt the stored secret and produce a real HMAC-SHA256 signature
  let signature = '';
  try {
    const plaintextSecret = decryptSecret(hook.encryptedSecret);
    signature = signPayload(payloadStr, plaintextSecret);
  } catch (err) {
    logger.warn({ err, webhookId }, 'Failed to decrypt webhook secret for signing');
  }

  try {
    const res = await postJsonToSafeUrl(
      hook.url,
      payloadStr,
      {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': signature ? `sha256=${signature}` : '',
        'X-Webhook-Test': 'true',
      },
      10000,
    );
    responseStatus = res.status;
    responseBody = res.body;
  } catch (err) {
    logger.warn({ err, webhookId, ...webhookLogMeta(hook.url) }, 'Webhook test delivery failed');
    responseStatus = 0;
    responseBody = err instanceof Error ? err.message : 'Connection failed';
  }

  // Record delivery
  await db.insert(webhookDeliveries).values({
    id: uuidv4(),
    webhookId,
    eventType: 'webhook.test',
    payload: JSON.stringify(testPayload),
    responseStatus,
    responseBody,
    deliveredAt: now,
  });

  return {
    signed: Boolean(signature),
    responseStatus,
    responseBody,
    deliveredAt: now,
  };
}
