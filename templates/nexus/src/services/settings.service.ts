/**
 * Settings service — application-wide key-value configuration store.
 *
 * Phase 4 B7. Admin Dashboard ships ~12 predefined settings across four categories
 * (general / security / email / integrations). The shape is reusable for
 * TP02, where developers can add custom keys; at Admin Dashboard admins edit values only
 * (the seed defines the schema, the UI surfaces edit controls).
 *
 * Cache: a single in-process snapshot keyed by setting key. Invalidated
 * (entire snapshot cleared) on any write. Reads in the same process tick
 * after a write WILL see the new value (covered by tests).
 *
 * Secrets: values where `is_secret = true` are masked in list/get
 * responses (returned as the literal string `'***'`). Audit-log entries
 * for writes to secret keys redact both `from` and `to` to `'***'` so
 * forensic trails never leak credentials.
 *
 * Type validation (write side):
 *   - 'string'  → typeof value === 'string'
 *   - 'number'  → typeof value === 'number' && Number.isFinite(value)
 *   - 'boolean' → typeof value === 'boolean'
 *   - 'json'    → any non-undefined value, must JSON-serialise
 *   - 'select'  → string included in metadata.options[]
 */
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { systemSettings } from '@/lib/db/schema';
import { logAction } from '@/services/audit.service';
import { ValidationError, NotFoundError } from '@/lib/errors';
import { logger } from '@/lib/logger';

export type SettingType = 'string' | 'number' | 'boolean' | 'json' | 'select';

export interface SettingRecord {
  key: string;
  value: unknown;
  category: string;
  label: string;
  description: string | null;
  type: SettingType;
  metadata: Record<string, unknown>;
  isSecret: boolean;
  updatedAt: string;
  updatedBy: string | null;
}

const MASK = '***';

interface CacheState {
  snapshot: Map<string, SettingRecord> | null;
}

// Module-scoped cache. A single Map keyed by setting key holds the full
// dataset. Any write clears the snapshot — the next read repopulates from
// the DB. This is the simplest invariant: no per-key staleness window.
const cache: CacheState = { snapshot: null };

function rowToRecord(row: typeof systemSettings.$inferSelect): SettingRecord {
  return {
    key: row.key,
    value: row.value,
    category: row.category,
    label: row.label,
    description: row.description,
    type: row.type as SettingType,
    metadata: row.metadata as Record<string, unknown>,
    isSecret: row.isSecret,
    updatedAt: row.updatedAt,
    updatedBy: row.updatedBy,
  };
}

function maskRecord(r: SettingRecord): SettingRecord {
  return r.isSecret ? { ...r, value: MASK } : r;
}

async function loadSnapshot(): Promise<Map<string, SettingRecord>> {
  if (cache.snapshot) return cache.snapshot;
  const rows = await db.select().from(systemSettings);
  const map = new Map<string, SettingRecord>();
  for (const row of rows) {
    map.set(row.key, rowToRecord(row));
  }
  cache.snapshot = map;
  return map;
}

/** Test-only / explicit cache reset. Exposed because some integration tests
 *  swap the underlying mocked db between cases and need a clean snapshot. */
export function clearSettingsCache(): void {
  cache.snapshot = null;
}

/**
 * List settings. Secret values are masked. Pass a category to filter.
 * Returns rows ordered by category then key for stable UI rendering.
 */
export async function listSettings(category?: string): Promise<SettingRecord[]> {
  const snapshot = await loadSnapshot();
  const all = Array.from(snapshot.values());
  const filtered = category ? all.filter((r) => r.category === category) : all;
  filtered.sort((a, b) =>
    a.category === b.category
      ? a.key.localeCompare(b.key)
      : a.category.localeCompare(b.category),
  );
  return filtered.map(maskRecord);
}

/**
 * Read a single setting value (typed). Secret values are masked unless
 * `revealSecret` is true. Returns `undefined` if the key is unknown.
 */
export async function getSetting<T = unknown>(
  key: string,
  opts: { revealSecret?: boolean } = {},
): Promise<T | undefined> {
  const snapshot = await loadSnapshot();
  const row = snapshot.get(key);
  if (!row) return undefined;
  if (row.isSecret && !opts.revealSecret) return MASK as T;
  return row.value as T;
}

/**
 * Read a single setting with full metadata. Used by the API to render
 * the editor (so the client knows the type, options, etc).
 */
export async function getSettingTyped(
  key: string,
  opts: { revealSecret?: boolean } = {},
): Promise<SettingRecord | null> {
  const snapshot = await loadSnapshot();
  const row = snapshot.get(key);
  if (!row) return null;
  return row.isSecret && !opts.revealSecret ? maskRecord(row) : row;
}

function validateType(record: SettingRecord, value: unknown): void {
  switch (record.type) {
    case 'string': {
      if (typeof value !== 'string') {
        throw new ValidationError([
          { field: 'value', message: `Setting "${record.key}" requires a string value` },
        ]);
      }
      const max = typeof record.metadata.maxLength === 'number' ? record.metadata.maxLength : 4096;
      if (value.length > max) {
        throw new ValidationError([
          { field: 'value', message: `Value must be at most ${max} characters` },
        ]);
      }
      return;
    }
    case 'number': {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new ValidationError([
          { field: 'value', message: `Setting "${record.key}" requires a finite number` },
        ]);
      }
      if (typeof record.metadata.min === 'number' && value < record.metadata.min) {
        throw new ValidationError([
          { field: 'value', message: `Value must be at least ${record.metadata.min}` },
        ]);
      }
      if (typeof record.metadata.max === 'number' && value > record.metadata.max) {
        throw new ValidationError([
          { field: 'value', message: `Value must be at most ${record.metadata.max}` },
        ]);
      }
      return;
    }
    case 'boolean': {
      if (typeof value !== 'boolean') {
        throw new ValidationError([
          { field: 'value', message: `Setting "${record.key}" requires a boolean value` },
        ]);
      }
      return;
    }
    case 'json': {
      if (value === undefined) {
        throw new ValidationError([
          { field: 'value', message: 'Value cannot be undefined' },
        ]);
      }
      // Must be JSON-serialisable. Drizzle pushes via the pg driver which
      // will JSON.stringify; throwing here gives a clearer error than a
      // server 500 from the DB layer.
      try {
        JSON.stringify(value);
      } catch {
        throw new ValidationError([
          { field: 'value', message: 'Value must be JSON-serialisable' },
        ]);
      }
      return;
    }
    case 'select': {
      const opts = Array.isArray(record.metadata.options)
        ? (record.metadata.options as unknown[])
        : [];
      if (typeof value !== 'string' || !opts.includes(value)) {
        throw new ValidationError([
          {
            field: 'value',
            message: `Value must be one of: ${opts.map(String).join(', ')}`,
          },
        ]);
      }
      return;
    }
    default: {
      throw new ValidationError([
        { field: 'type', message: `Unknown setting type: ${String(record.type)}` },
      ]);
    }
  }
}

/**
 * Update a setting value. Validates type/metadata, writes, then logs to
 * audit_log with `setting.updated`. Throws NotFoundError if the key is
 * unknown (admins cannot create new keys at Admin Dashboard).
 */
export async function setSetting(
  key: string,
  value: unknown,
  actorUserId: string,
): Promise<SettingRecord> {
  const snapshot = await loadSnapshot();
  const existing = snapshot.get(key);
  if (!existing) {
    throw new NotFoundError('Setting', key);
  }
  validateType(existing, value);

  const now = new Date().toISOString();
  const [updated] = await db
    .update(systemSettings)
    .set({ value, updatedAt: now, updatedBy: actorUserId })
    .where(eq(systemSettings.key, key))
    .returning();

  if (!updated) {
    // The row vanished between the cache hit and the write — extremely
    // rare in practice (would require concurrent migration), but we don't
    // want to silently drop the audit trail.
    throw new NotFoundError('Setting', key);
  }

  // Invalidate the entire snapshot. Cheaper alternative would be to
  // write through to the cache, but full invalidation eliminates any
  // chance of staleness when the DB applies coercions or defaults.
  clearSettingsCache();

  // Audit. Redact secrets in BOTH `from` and `to` so the trail records
  // "this admin changed this key" without leaking the value.
  const from = existing.isSecret ? MASK : existing.value;
  const to = existing.isSecret ? MASK : value;
  try {
    await logAction({
      userId: actorUserId,
      action: 'setting.updated',
      entityType: 'setting',
      entityId: key,
      details: { key, from, to, actor: actorUserId },
    });
  } catch (error) {
    logger.error({ err: error, key }, 'Failed to write audit log for setting.updated');
  }

  return rowToRecord(updated);
}
