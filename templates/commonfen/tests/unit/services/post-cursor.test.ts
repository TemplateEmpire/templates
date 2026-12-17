import { describe, it, expect } from 'vitest';
import { encodeCursor, decodeCursor } from '@/services/post.service';
import { validateCursor } from '@/lib/api-utils';
import { ValidationError } from '@/lib/errors';

describe('encodeCursor / decodeCursor', () => {
  it('round-trips a composite cursor', () => {
    const cursor = encodeCursor('2026-04-27T08:00:00.000Z', 'aaaa1111-aaaa-1111-aaaa-111111111111');
    expect(decodeCursor(cursor)).toEqual({
      createdAt: '2026-04-27T08:00:00.000Z',
      id: 'aaaa1111-aaaa-1111-aaaa-111111111111',
    });
  });

  it('returns null for null/empty input', () => {
    expect(decodeCursor(null)).toBeNull();
    expect(decodeCursor('')).toBeNull();
  });

  it('decodes legacy bare-timestamp cursors (pre-1.2.11) with id=null, not id=""', () => {
    // Legacy cursors from v1.2.10 stored only the timestamp. Decoding to id=null
    // signals callers to drop the secondary tie-breaker clause — using id=''
    // would make `id > ''` true for every same-timestamp row in ASC pagination
    // and re-emit boundary rows.
    const decoded = decodeCursor('2026-04-27T08:00:00.000Z');
    expect(decoded).toEqual({ createdAt: '2026-04-27T08:00:00.000Z', id: null });
  });

  it('handles ids that contain hyphens (UUIDs are the typical case)', () => {
    const id = '550e8400-e29b-41d4-a716-446655440000';
    const cursor = encodeCursor('2026-04-27T08:00:00.000Z', id);
    expect(decodeCursor(cursor)).toEqual({
      createdAt: '2026-04-27T08:00:00.000Z',
      id,
    });
  });

  it('only splits on the first `|` (timestamps and UUIDs never contain `|` but be defensive)', () => {
    // If somehow an id contained `|`, splitting on the first occurrence preserves the rest.
    const cursor = '2026-04-27T08:00:00.000Z|weird|id|with|pipes';
    expect(decodeCursor(cursor)).toEqual({
      createdAt: '2026-04-27T08:00:00.000Z',
      id: 'weird|id|with|pipes',
    });
  });
});

describe('validateCursor (route → service round-trip)', () => {
  // Regression-locks the v1.2.11 P0 where the route-level validator only
  // accepted bare ISO timestamps but the service emitted composite cursors.
  // Page 1 returned cursor `T|id` and page 2 was rejected with VALIDATION_ERROR.

  it('accepts the composite cursor format the service emits', () => {
    const cursor = encodeCursor('2026-04-27T08:00:00.000Z', '550e8400-e29b-41d4-a716-446655440000');
    expect(() => validateCursor(cursor)).not.toThrow();
    expect(validateCursor(cursor)).toBe(cursor);
  });

  it('still accepts pre-1.2.11 bare-timestamp cursors (backwards compat)', () => {
    expect(() => validateCursor('2026-04-27T08:00:00.000Z')).not.toThrow();
  });

  it('rejects garbage', () => {
    expect(() => validateCursor('not-a-cursor')).toThrow(ValidationError);
    expect(() => validateCursor('2026-04-27|550e8400')).toThrow(ValidationError); // missing time component
  });

  it('rejects oversized id segments (max 64 chars)', () => {
    const longId = 'a'.repeat(65);
    expect(() => validateCursor(`2026-04-27T08:00:00.000Z|${longId}`)).toThrow(ValidationError);
  });

  it('rejects id segments with disallowed characters (path traversal / SQL meta)', () => {
    expect(() => validateCursor("2026-04-27T08:00:00.000Z|abc';DROP TABLE")).toThrow(ValidationError);
    expect(() => validateCursor('2026-04-27T08:00:00.000Z|../etc/passwd')).toThrow(ValidationError);
  });

  it('null/undefined/empty pass through as null', () => {
    expect(validateCursor(null)).toBeNull();
    expect(validateCursor(undefined)).toBeNull();
    expect(validateCursor('')).toBeNull();
  });
});
