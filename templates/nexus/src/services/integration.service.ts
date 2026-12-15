import { v4 as uuidv4 } from 'uuid';
import { createHash, createHmac, createCipheriv, createDecipheriv, randomBytes } from 'crypto';
import { lookup } from 'dns/promises';
import { isIP } from 'net';
import { db } from '@/lib/db';
import {
  apiKeys,
  webhooks,
  webhookEvents,
  webhookDeliveries,
} from '@/lib/db/schema';
import { eq, and, sql, count, isNull } from 'drizzle-orm';
import { NotFoundError, AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';

// ─── SSRF Protection ────────────────────────────────────

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'metadata.google.internal',
  'metadata',
  '169.254.169.254',
  '100.100.100.200', // Alibaba ECS metadata
]);

const HOSTNAME_RE =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.?$/i;

function toCanonicalIpv4FromInteger(hostname: string): string | null {
  let numeric: number | null = null;
  if (/^\d+$/.test(hostname)) {
    const parsed = Number.parseInt(hostname, 10);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 0xffffffff) {
      numeric = parsed;
    }
  } else if (/^0x[0-9a-f]+$/i.test(hostname)) {
    const parsed = Number.parseInt(hostname, 16);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 0xffffffff) {
      numeric = parsed;
    }
  }

  if (numeric === null) return null;
  return [
    (numeric >>> 24) & 0xff,
    (numeric >>> 16) & 0xff,
    (numeric >>> 8) & 0xff,
    numeric & 0xff,
  ].join('.');
}

function isPrivateIpv4(address: string): boolean {
  const octets = address.split('.').map((part) => Number.parseInt(part, 10));
  if (octets.length !== 4 || octets.some((part) => Number.isNaN(part) || part < 0 || part > 255)) {
    return true;
  }

  const a = octets[0]!;
  const b = octets[1]!;
  const c = octets[2]!;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a === 169 && b === 254) return true; // Link-local
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 0 && c === 0) return true; // IETF protocol assignments
  if (a === 192 && b === 168) return true;
  if (a === 198 && (b === 18 || b === 19)) return true; // Benchmarking
  if (a >= 224) return true; // Multicast + reserved
  return false;
}

function isPrivateIpv6(address: string): boolean {
  const lower = address.toLowerCase();
  if (lower === '::' || lower === '::1') return true;
  if (lower.startsWith('fc') || lower.startsWith('fd')) return true; // Unique local
  if (lower.startsWith('fe8') || lower.startsWith('fe9') || lower.startsWith('fea') || lower.startsWith('feb')) {
    return true; // Link-local fe80::/10
  }
  if (lower.startsWith('ff')) return true; // Multicast
  if (lower.startsWith('2001:db8:')) return true; // Documentation range

  if (lower.startsWith('::ffff:')) {
    const mapped = lower.slice('::ffff:'.length);
    if (isIP(mapped) === 4) {
      return isPrivateIpv4(mapped);
    }
  }
  return false;
}

function isPrivateIpAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return isPrivateIpv4(address);
  if (family === 6) return isPrivateIpv6(address);
  return true;
}

async function resolveHostAddresses(hostname: string): Promise<string[]> {
  if (isIP(hostname)) return [hostname];

  const integerIp = toCanonicalIpv4FromInteger(hostname);
  if (integerIp) return [integerIp];

  if (!HOSTNAME_RE.test(hostname)) return [];

  try {
    const records = await lookup(hostname, { all: true, verbatim: true });
    return records.map((record) => record.address);
  } catch {
    return [];
  }
}

async function isUrlSafe(urlString: string): Promise<boolean> {
  try {
    const parsed = new URL(urlString);

    // Only allow http/https
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }

    // Prevent credentialed URLs (avoid accidental secret leakage to third-party hosts)
    if (parsed.username || parsed.password) {
      return false;
    }

    const hostname = parsed.hostname.toLowerCase().replace(/\.$/, '');
    if (!hostname) return false;

    // Block known internal hostnames / metadata endpoints
    if (BLOCKED_HOSTNAMES.has(hostname)) {
      return false;
    }

    const resolvedAddresses = await resolveHostAddresses(hostname);
    if (resolvedAddresses.length === 0) return false;
    return resolvedAddresses.every((address) => !isPrivateIpAddress(address));
  } catch {
    return false;
  }
}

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

  // Wrap count check + insert in a transaction to avoid TOCTOU race
  await db.transaction(async (tx) => {
    const maxKeys = 5;

    const [activeCount] = await tx
      .select({ count: count() })
      .from(apiKeys)
      .where(and(eq(apiKeys.userId, userId), isNull(apiKeys.revokedAt)))
      .limit(1);

    if ((activeCount?.count ?? 0) >= maxKeys) {
      throw new AppError(
        'PLAN_LIMIT_REACHED',
        `This workspace allows a maximum of ${maxKeys} API keys`,
        403,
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
    const res = await fetch(hook.url, {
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
