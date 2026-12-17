import { v4 as uuidv4 } from 'uuid';
import { createHash, createHmac, createCipheriv, createDecipheriv, randomBytes } from 'crypto';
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
import { isUrlSafe, safeFetch } from '@/lib/ssrf-guard';
import { SITE_CONFIG } from '@/lib/site-config';

function sha256(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}

// ─── Webhook Secret Encryption ──────────────────────────
// Secrets are stored encrypted (AES-256-GCM) so the server can sign webhook
// deliveries with a real HMAC.
//
// Key resolution (in order of preference):
//   1. WEBHOOK_ENCRYPTION_KEY  — dedicated, recommended in production. Rotate
//      independently of session-signing keys without breaking webhooks.
//   2. JWT_SECRET (legacy)     — falls back so existing deployments keep
//      decrypting historical secrets after upgrade. A warning is logged once
//      per process so operators move to the dedicated key.
//   3. dev-only constant       — only when neither env var is set; rejected
//      in production by the env guard at startup.

let warnedAboutLegacyWebhookKey = false;

function getWebhookEncryptionKey(): Buffer {
  const dedicated = process.env.WEBHOOK_ENCRYPTION_KEY;
  if (dedicated) {
    return createHash('sha256').update(`webhook-secret-encryption:${dedicated}`).digest();
  }
  const jwt = process.env.JWT_SECRET;
  if (jwt) {
    if (!warnedAboutLegacyWebhookKey && process.env.NODE_ENV === 'production') {
      warnedAboutLegacyWebhookKey = true;
      logger.warn(
        'WEBHOOK_ENCRYPTION_KEY not set: falling back to JWT_SECRET. Set a dedicated key so JWT_SECRET rotation does not break stored webhook secrets.',
      );
    }
    return createHash('sha256').update(`webhook-secret-encryption:${jwt}`).digest();
  }
  return createHash('sha256').update('webhook-secret-encryption:dev-only-webhook-key').digest();
}

function encryptSecret(plaintext: string): string {
  const key = getWebhookEncryptionKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

function decryptSecret(encrypted: string): string {
  const key = getWebhookEncryptionKey();
  const data = Buffer.from(encrypted, 'base64');
  const iv = data.subarray(0, 12);
  const tag = data.subarray(12, 28);
  const ciphertext = data.subarray(28);
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return decipher.update(ciphertext, undefined, 'utf8') + decipher.final('utf8');
}

function signPayload(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('hex');
}

// ─── API Keys ───────────────────────────────────────────

export async function listApiKeys(userId: string) {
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

export async function createApiKey(userId: string, name: string) {
  const keyPrefix = SITE_CONFIG.apiKeys.prefix || 'app_live_';
  const rawKey = `${keyPrefix}${randomBytes(16).toString('hex')}`;
  const prefix = rawKey.slice(0, 16);
  const keyHash = sha256(rawKey);
  const id = uuidv4();
  const now = new Date().toISOString();

  // Fixed cap of 5 API keys per user. (Per-plan limits were tied to SaaS Starter-only
  // billing; Social / Community has no plans, so a flat cap is the spec-accurate behaviour.)
  const MAX_API_KEYS = 5;

  await db.transaction(async (tx) => {
    const [activeCount] = await tx
      .select({ count: count() })
      .from(apiKeys)
      .where(and(eq(apiKeys.userId, userId), isNull(apiKeys.revokedAt)))
      .limit(1);

    if ((activeCount?.count ?? 0) >= MAX_API_KEYS) {
      throw new PaymentRequiredError(
        'API_KEY_LIMIT_REACHED',
        `You've reached the ${MAX_API_KEYS}-key limit. Revoke an unused key to create another.`,
      );
    }

    await tx.insert(apiKeys)
      .values({ id, userId, name, keyPrefix: prefix, keyHash, createdAt: now });
  });

  // Return the full key ONLY in this response
  return { id, name, key: rawKey, prefix, createdAt: now };
}

export async function revokeApiKey(userId: string, keyId: string) {
  const [key] = await db
    .select({ id: apiKeys.id })
    .from(apiKeys)
    .where(and(eq(apiKeys.id, keyId), eq(apiKeys.userId, userId)))
    .limit(1);

  if (!key) {
    throw new NotFoundError('API key', keyId);
  }

  await db.update(apiKeys)
    .set({ revokedAt: new Date().toISOString() })
    .where(eq(apiKeys.id, keyId));
}

// ─── Webhooks ───────────────────────────────────────────

export async function listWebhooks(userId: string) {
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
  const hookMap = new Map<string, { id: string; url: string; events: string[]; active: boolean; createdAt: string }>();
  for (const row of rows) {
    if (!hookMap.has(row.id)) {
      hookMap.set(row.id, { id: row.id, url: row.url, events: [], active: row.active, createdAt: row.createdAt });
    }
    if (row.eventType) {
      hookMap.get(row.id)!.events.push(row.eventType);
    }
  }

  return { webhooks: Array.from(hookMap.values()) };
}

export async function createWebhook(userId: string, url: string, events: string[]) {
  if (!(await isUrlSafe(url))) {
    throw new AppError('INVALID_URL', 'Webhook URL must be a public HTTP(S) endpoint', 400);
  }

  const id = uuidv4();
  const secret = `whsec_${randomBytes(24).toString('hex')}`;
  const encryptedSecret = encryptSecret(secret);
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    await tx.insert(webhooks)
      .values({ id, userId, url, encryptedSecret, active: true, createdAt: now, updatedAt: now });

    if (events.length > 0) {
      await tx.insert(webhookEvents)
        .values(events.map((eventType) => ({ webhookId: id, eventType })));
    }
  });

  return { id, url, events, secret, active: true, createdAt: now };
}

export async function updateWebhook(
  userId: string,
  webhookId: string,
  data: { url?: string; events?: string[]; active?: boolean },
) {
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
    await tx.update(webhooks).set(updates).where(eq(webhooks.id, webhookId));

    if (data.events) {
      await tx.delete(webhookEvents).where(eq(webhookEvents.webhookId, webhookId));
      if (data.events.length > 0) {
        await tx.insert(webhookEvents)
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

export async function deleteWebhook(userId: string, webhookId: string) {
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

export async function getWebhookDeliveries(userId: string, webhookId: string, limit: number, cursor?: string) {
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

export async function testWebhook(userId: string, webhookId: string) {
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
    // safeFetch resolves DNS once and pins the connection to the first safe
    // address — closes the DNS-rebinding TOCTOU gap that isUrlSafe alone has.
    const res = await safeFetch(hook.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': signature ? `sha256=${signature}` : '',
        'X-Webhook-Test': 'true',
      },
      body: payloadStr,
      // Do not follow redirects: prevents redirect-chained SSRF to internal hosts.
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
    });
    if (!res) {
      throw new AppError('INVALID_URL', 'Webhook URL resolved to a non-public address', 400);
    }
    responseStatus = res.status;
    responseBody = await res.text().catch(() => '');
  } catch (err) {
    logger.warn({ err, webhookId, url: hook.url }, 'Webhook test delivery failed');
    responseStatus = 0;
    responseBody = err instanceof Error ? err.message : 'Connection failed';
  }

  // Record delivery
  await db.insert(webhookDeliveries)
    .values({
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
