import { createHash, createHmac, createCipheriv, createDecipheriv, randomBytes } from 'crypto';
import { lookup } from 'dns/promises';
import { request as httpRequest } from 'http';
import { request as httpsRequest } from 'https';
import type { RequestOptions } from 'http';
import { isIP } from 'net';
import { logger } from '@/lib/logger';

// SSRF protection + webhook secret encryption helpers. All exports are internal;
// only the integration service imports them.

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

function requiresHttpsWebhook(): boolean {
  return process.env.NODE_ENV === 'production';
}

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
  if (
    lower.startsWith('fe8') ||
    lower.startsWith('fe9') ||
    lower.startsWith('fea') ||
    lower.startsWith('feb')
  ) {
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

export async function isUrlSafe(urlString: string): Promise<boolean> {
  try {
    const parsed = new URL(urlString);

    // Only allow http/https
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    if (requiresHttpsWebhook() && parsed.protocol !== 'https:') {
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

interface SafeTarget {
  parsed: URL;
  address: string;
  family: 4 | 6;
}

async function resolveSafeTarget(urlString: string): Promise<SafeTarget> {
  const parsed = new URL(urlString);

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Webhook URL must use http or https');
  }
  if (requiresHttpsWebhook() && parsed.protocol !== 'https:') {
    throw new Error('Webhook URL must use https in production');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Webhook URL must not include credentials');
  }

  const hostname = parsed.hostname.toLowerCase().replace(/\.$/, '');
  if (!hostname || BLOCKED_HOSTNAMES.has(hostname)) {
    throw new Error('Webhook URL host is blocked');
  }

  const resolvedAddresses = await resolveHostAddresses(hostname);
  if (resolvedAddresses.length === 0) {
    throw new Error('Webhook URL host could not be resolved');
  }
  if (resolvedAddresses.some((address) => isPrivateIpAddress(address))) {
    throw new Error('Webhook URL resolves to a private or reserved address');
  }

  const address = resolvedAddresses[0]!;
  const family = isIP(address);
  if (family !== 4 && family !== 6) {
    throw new Error('Webhook URL host resolved to an invalid address');
  }

  return { parsed, address, family };
}

export async function postJsonToSafeUrl(
  urlString: string,
  body: string,
  headers: Record<string, string>,
  timeoutMs = 10_000,
): Promise<{ status: number; statusText: string; body: string }> {
  // DNS-rebinding safe: resolveSafeTarget resolves the host, rejects if ANY
  // resolved address is private/reserved, and returns the validated IP. We then
  // connect to that exact IP (`hostname: target.address` below) — never the
  // hostname — so there is no second DNS lookup an attacker could rebind between
  // validation and connect. SNI/Host still carry the original hostname for TLS
  // and virtual-host routing.
  const target = await resolveSafeTarget(urlString);
  const isHttps = target.parsed.protocol === 'https:';
  const requestFn = isHttps ? httpsRequest : httpRequest;
  const path = `${target.parsed.pathname}${target.parsed.search}`;
  const responseChunks: Buffer[] = [];

  const options: RequestOptions & { servername?: string } = {
    protocol: target.parsed.protocol,
    hostname: target.address,
    family: target.family,
    port: target.parsed.port || (isHttps ? 443 : 80),
    method: 'POST',
    path,
    headers: {
      ...headers,
      Host: target.parsed.host,
      'Content-Length': Buffer.byteLength(body).toString(),
    },
  };

  if (isHttps) {
    options.servername = target.parsed.hostname;
  }

  return new Promise((resolve, reject) => {
    const req = requestFn(options, (res) => {
      res.on('data', (chunk: Buffer) => {
        if (Buffer.concat(responseChunks).length < 4096) {
          responseChunks.push(chunk);
        }
      });
      res.on('end', () => {
        resolve({
          status: res.statusCode ?? 0,
          statusText: res.statusMessage ?? '',
          body: Buffer.concat(responseChunks).toString('utf8').slice(0, 4096),
        });
      });
    });

    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error('Webhook request timed out'));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

export function sha256(input: string): string {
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
const PLACEHOLDER_SECRET_PATTERNS = [
  'change-me',
  'change-in-production',
  'dev-only',
  'demo-secret',
];
const WEBHOOK_ENCRYPTION_KEY_PATTERN = /^[a-f0-9]{64}$/i;

function isPlaceholderSecret(value: string): boolean {
  const lower = value.toLowerCase();
  return PLACEHOLDER_SECRET_PATTERNS.some((pattern) => lower.includes(pattern));
}

function isValidWebhookEncryptionKey(value: string): boolean {
  return WEBHOOK_ENCRYPTION_KEY_PATTERN.test(value.trim());
}

function getWebhookEncryptionKey(): Buffer {
  const dedicated = process.env.WEBHOOK_ENCRYPTION_KEY;
  if (dedicated) {
    const trimmed = dedicated.trim();
    if (
      process.env.NODE_ENV === 'production' &&
      isPlaceholderSecret(trimmed)
    ) {
      throw new Error(
        'WEBHOOK_ENCRYPTION_KEY contains a placeholder value. Set a unique, random secret for production.',
      );
    }
    if (process.env.NODE_ENV === 'production' && !isValidWebhookEncryptionKey(trimmed)) {
      throw new Error(
        'WEBHOOK_ENCRYPTION_KEY must be 64 hex characters in production. Generate one with: openssl rand -hex 32',
      );
    }
    return createHash('sha256').update(`webhook-secret-encryption:${trimmed}`).digest();
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'WEBHOOK_ENCRYPTION_KEY is required in production so JWT_SECRET rotation cannot break stored webhook secrets.',
    );
  }
  const jwt = process.env.JWT_SECRET;
  if (jwt) {
    if (!warnedAboutLegacyWebhookKey && process.env.NODE_ENV !== 'test') {
      warnedAboutLegacyWebhookKey = true;
      logger.warn(
        'WEBHOOK_ENCRYPTION_KEY not set; falling back to JWT_SECRET for development. Set a dedicated key before deployment.',
      );
    }
    return createHash('sha256').update(`webhook-secret-encryption:${jwt}`).digest();
  }
  return createHash('sha256').update('webhook-secret-encryption:dev-only-webhook-key').digest();
}

export function encryptSecret(plaintext: string): string {
  const key = getWebhookEncryptionKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

export function decryptSecret(encrypted: string): string {
  const key = getWebhookEncryptionKey();
  const data = Buffer.from(encrypted, 'base64');
  const iv = data.subarray(0, 12);
  const tag = data.subarray(12, 28);
  const ciphertext = data.subarray(28);
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return decipher.update(ciphertext, undefined, 'utf8') + decipher.final('utf8');
}

export function signPayload(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('hex');
}
