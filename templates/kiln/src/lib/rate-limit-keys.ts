import { createHash } from 'crypto';

export function hashRateLimitSubject(subject: string): string {
  return createHash('sha256').update(subject.trim().toLowerCase()).digest('hex').slice(0, 32);
}

export function hashRateLimitUserId(userId: string): string {
  return hashRateLimitSubject(userId);
}

export function userRateLimitKeyFragments(userId: string): string[] {
  const trimmed = userId.trim();
  return [
    `:user:${hashRateLimitUserId(trimmed)}`,
    // Legacy rows from versions that embedded the raw user id.
    `:user:${trimmed}`,
  ];
}
