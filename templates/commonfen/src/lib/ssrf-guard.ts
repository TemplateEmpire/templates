import { lookup } from 'dns/promises';
import type { LookupOptions } from 'dns';
import { isIP } from 'net';
import { Agent, fetch as undiciFetch, type RequestInit as UndiciRequestInit } from 'undici';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'metadata.google.internal',
  'metadata',
  '169.254.169.254',
  '100.100.100.200',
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
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 0 && c === 0) return true;
  if (a === 192 && b === 168) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a >= 224) return true;
  return false;
}

// Canonicalise an IPv6 address by expanding `::` and zero-padding each group
// to 4 hex digits. This converts forms like `0:0:0:0:0:0:0:1`, `::1`, and
// `2001:DB8::1` into a single comparable representation before prefix checks.
function canonicaliseIpv6(address: string): string | null {
  const lower = address.toLowerCase();
  if (isIP(lower) !== 6) return null;

  // Strip zone id (fe80::1%eth0)
  const zoneIdx = lower.indexOf('%');
  const addr = zoneIdx >= 0 ? lower.slice(0, zoneIdx) : lower;

  const [head, tail] = addr.includes('::') ? addr.split('::', 2) : [addr, ''];
  const headGroups = head ? head!.split(':') : [];
  const tailGroups = tail ? tail.split(':') : [];

  // Handle embedded IPv4 in last group (e.g. ::ffff:127.0.0.1)
  const last = tailGroups[tailGroups.length - 1] ?? headGroups[headGroups.length - 1] ?? '';
  if (last.includes('.') && isIP(last) === 4) {
    const parts = last.split('.').map((n) => Number.parseInt(n, 10));
    const high = ((parts[0]! << 8) | parts[1]!).toString(16);
    const low = ((parts[2]! << 8) | parts[3]!).toString(16);
    if (tailGroups.length > 0) {
      tailGroups.splice(-1, 1, high, low);
    } else {
      headGroups.splice(-1, 1, high, low);
    }
  }

  const totalGroups = headGroups.length + tailGroups.length;
  if (totalGroups > 8) return null;
  const fillCount = 8 - totalGroups;
  const allGroups = [...headGroups, ...Array(fillCount).fill('0'), ...tailGroups];
  return allGroups.map((g) => g.padStart(4, '0')).join(':');
}

function isPrivateIpv6(address: string): boolean {
  const canonical = canonicaliseIpv6(address);
  if (!canonical) return true; // Unparseable — fail closed.

  // Loopback ::1 and unspecified ::
  if (canonical === '0000:0000:0000:0000:0000:0000:0000:0000') return true;
  if (canonical === '0000:0000:0000:0000:0000:0000:0000:0001') return true;

  // Unique local fc00::/7  (first group fc00-fdff)
  const first = canonical.slice(0, 4);
  if (first >= 'fc00' && first <= 'fdff') return true;

  // Link-local fe80::/10  (fe80-febf)
  if (first >= 'fe80' && first <= 'febf') return true;

  // Multicast ff00::/8
  if (first.startsWith('ff')) return true;

  // Documentation 2001:db8::/32
  if (canonical.startsWith('2001:0db8:')) return true;

  // IPv4-mapped ::ffff:0:0/96 → recurse into IPv4 check
  if (canonical.startsWith('0000:0000:0000:0000:0000:ffff:')) {
    const lastTwo = canonical.split(':').slice(-2);
    const hi = Number.parseInt(lastTwo[0]!, 16);
    const lo = Number.parseInt(lastTwo[1]!, 16);
    const mapped = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
    return isPrivateIpv4(mapped);
  }

  return false;
}

export function isPrivateIpAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return isPrivateIpv4(address);
  if (family === 6) return isPrivateIpv6(address);
  return true;
}

export async function resolveHostAddresses(hostname: string): Promise<string[]> {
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

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }

    if (parsed.username || parsed.password) {
      return false;
    }

    const hostname = parsed.hostname.toLowerCase().replace(/\.$/, '');
    if (!hostname) return false;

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

/**
 * Fetch a URL with DNS-rebinding TOCTOU protection.
 *
 * Resolves the hostname once, validates every returned address against the
 * private-IP blocklist, then pins the connection to the first safe address via
 * an undici Agent with a custom `lookup` hook. A malicious DNS server cannot
 * return a public IP during validation and a private IP during fetch because
 * the resolved address is captured up-front and re-used.
 *
 * Returns null if the URL fails isUrlSafe (same contract as pre-flight check).
 */
export async function safeFetch(
  urlString: string,
  init: UndiciRequestInit = {},
): Promise<Response | null> {
  try {
    const parsed = new URL(urlString);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;

    const hostname = parsed.hostname.toLowerCase().replace(/\.$/, '');
    if (!hostname || BLOCKED_HOSTNAMES.has(hostname)) return null;

    const resolvedAddresses = await resolveHostAddresses(hostname);
    if (resolvedAddresses.length === 0) return null;
    if (!resolvedAddresses.every((addr) => !isPrivateIpAddress(addr))) return null;

    const pinnedAddress = resolvedAddresses[0]!;
    const pinnedFamily: 4 | 6 = isIP(pinnedAddress) === 6 ? 6 : 4;

    const dispatcher = new Agent({
      connect: {
        lookup: (
          _hostname: string,
          _options: LookupOptions,
          cb: (err: NodeJS.ErrnoException | null, address: string, family: number) => void,
        ) => {
          cb(null, pinnedAddress, pinnedFamily);
        },
      },
    });

    try {
      const response = await undiciFetch(urlString, { ...init, dispatcher });
      return response as unknown as Response;
    } finally {
      await dispatcher.close();
    }
  } catch {
    return null;
  }
}
