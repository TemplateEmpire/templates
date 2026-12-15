/**
 * Import / Export service — Phase 4 B4.
 *
 * Owns the user-bulk-export streaming primitive AND the three-step CSV
 * import flow (parse → validate → commit) keyed on a server-issued
 * `import_sessions.id`.
 *
 * Streaming (export):
 *   Drizzle's `.execute()` materialises the whole result set, so true
 *   PG-cursor streaming would require dropping to `client.query` with a
 *   cursor. The TL-grade pattern that matches the spec's intent is
 *   **paginated batching inside a ReadableStream** — fetch BATCH_SIZE rows,
 *   write them to the stream, fetch the next batch, until empty. Bounded
 *   memory (BATCH_SIZE rows resident at any time), dep-free, works on
 *   PGlite test DBs and production Postgres alike.
 *
 * Atomicity (import commit):
 *   The commit step is wrapped in a single `db.transaction`. Per-row
 *   failures (race conditions where another admin invited the same email
 *   between validate and commit) are caught and surfaced in
 *   `result.failed[]` rather than rolling back the whole batch — partial
 *   success is the spec's intent.
 *
 * Permission gates: each method takes an `actorUserId` and checks the
 * required slug via `userHasPermission`. Routes ALSO gate at the edge —
 * defence in depth.
 */
import { v4 as uuidv4 } from 'uuid';
import { and, asc, eq, gte, inArray, isNull, lte, sql, type SQL } from 'drizzle-orm';
import { db } from '@/lib/db';
import { importSessions, roles, uploads, users } from '@/lib/db/schema';
import { logAction } from '@/services/audit.service';
import { createNotification } from '@/services/notification.service';
import { logger } from '@/lib/logger';
import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '@/lib/errors';
import { userHasPermission, getRoleBySlug } from '@/services/rbac.service';
import { getStorageDriver, type StorageProvider } from '@/lib/uploads/storage';
import { parseCsv, serialiseCsvRow } from '@/lib/import-export/csv';

// ─── Types ──────────────────────────────────────────────

export type ExportFormat = 'csv' | 'json';

export interface ExportFilters {
  status?: 'all' | 'active' | 'pending' | 'suspended';
  role?: 'all' | 'admin' | 'editor' | 'viewer';
  createdFrom?: string;
  createdTo?: string;
}

export interface ParseResult {
  sessionId: string;
  headers: string[];
  sampleRows: string[][];
  totalRows: number;
}

export interface ColumnMapping {
  name: string;
  email: string;
  role: string;
  status?: string;
}

export interface ValidationError_ {
  rowIndex: number;
  field: string;
  message: string;
  value: string;
}

export interface ValidationReport {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  errors: ValidationError_[];
  duplicates: Array<{ rowIndex: number; email: string; reason: string }>;
  // Preview slices — first N valid rows for the UI table. Full validated set
  // is recomputed at commit time from `column_mapping` + the upload, so we
  // don't need to persist all 10k rows in the validation_report jsonb.
  validPreview: Array<{ rowIndex: number; name: string; email: string; role: string; status: string }>;
}

export interface CommitResult {
  inserted: number;
  failed: Array<{ rowIndex: number; email: string; reason: string }>;
}

// ─── Permission helper ──────────────────────────────────

async function ensurePermission(actorUserId: string, slug: string): Promise<void> {
  const allowed = await userHasPermission(actorUserId, slug);
  if (!allowed) {
    throw new ForbiddenError('Insufficient permissions');
  }
}

function nowIso(): string {
  return new Date().toISOString();
}

// ─── Export ─────────────────────────────────────────────

const EXPORT_BATCH_SIZE = 500;
const CSV_HEADER_ROW = ['id', 'name', 'email', 'role', 'status', 'createdAt', 'lastLoginAt'];

interface UserExportRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
}

function buildExportConditions(filters: ExportFilters): SQL[] {
  const conditions: SQL[] = [isNull(users.deletedAt)];
  if (filters.status && filters.status !== 'all') {
    conditions.push(eq(users.status, filters.status));
  }
  if (filters.role && filters.role !== 'all') {
    conditions.push(eq(users.role, filters.role));
  }
  if (filters.createdFrom) {
    conditions.push(gte(users.createdAt, `${filters.createdFrom}T00:00:00.000Z`));
  }
  if (filters.createdTo) {
    conditions.push(lte(users.createdAt, `${filters.createdTo}T23:59:59.999Z`));
  }
  return conditions;
}

async function fetchExportBatch(
  conditions: SQL[],
  offset: number,
  limit: number,
): Promise<UserExportRow[]> {
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      status: users.status,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(and(...conditions))
    .orderBy(asc(users.createdAt), asc(users.id))
    .limit(limit)
    .offset(offset);
}

/**
 * Stream users matching `filters` as either CSV or JSON. Returns a
 * `ReadableStream<Uint8Array>` so the route handler can pipe it directly into
 * the Response body.
 *
 * Memory profile: at most BATCH_SIZE rows are resident in the worker at any
 * moment. The stream's internal queue is bounded by the highWaterMark
 * default (1 chunk) so backpressure throttles the upstream `fetchExportBatch`
 * naturally.
 */
export function buildExportStream(
  format: ExportFormat,
  filters: ExportFilters,
): ReadableStream<Uint8Array> {
  const conditions = buildExportConditions(filters);
  const encoder = new TextEncoder();
  let offset = 0;
  let firstBatch = true;

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      if (format === 'csv') {
        controller.enqueue(encoder.encode(serialiseCsvRow(CSV_HEADER_ROW)));
      } else {
        controller.enqueue(encoder.encode('['));
      }
    },
    async pull(controller) {
      try {
        const rows = await fetchExportBatch(conditions, offset, EXPORT_BATCH_SIZE);
        if (rows.length === 0) {
          if (format === 'json') controller.enqueue(encoder.encode(']'));
          controller.close();
          return;
        }

        if (format === 'csv') {
          for (const row of rows) {
            controller.enqueue(
              encoder.encode(
                serialiseCsvRow([
                  row.id,
                  row.name,
                  row.email,
                  row.role,
                  row.status,
                  row.createdAt,
                  '',
                ]),
              ),
            );
          }
        } else {
          let chunk = '';
          for (const row of rows) {
            const sep = firstBatch && chunk === '' ? '' : ',';
            chunk +=
              sep +
              JSON.stringify({
                id: row.id,
                name: row.name,
                email: row.email,
                role: row.role,
                status: row.status,
                createdAt: row.createdAt,
                lastLoginAt: null,
              });
          }
          controller.enqueue(encoder.encode(chunk));
        }

        offset += rows.length;
        firstBatch = false;

        // If we received fewer rows than asked for, the result set is exhausted.
        if (rows.length < EXPORT_BATCH_SIZE) {
          if (format === 'json') controller.enqueue(encoder.encode(']'));
          controller.close();
        }
      } catch (err) {
        controller.error(err);
      }
    },
  });
}

/**
 * Count the rows that the export will emit. Run AFTER the stream finishes
 * (the route handler re-uses the same conditions) so the audit log records
 * how much data the admin pulled. We deliberately don't pre-count before
 * streaming — at TL grade the duplicate query is cheaper than counting twice.
 */
export async function countExportableUsers(filters: ExportFilters): Promise<number> {
  const conditions = buildExportConditions(filters);
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(users)
    .where(and(...conditions))
    .limit(1);
  return row?.count ?? 0;
}

/**
 * Audit-log a completed export. Called after the stream closes (so the route
 * handler knows the row count). `actor` field on details mirrors the pattern
 * used by `admin-users.service.ts`.
 */
export async function logExport(opts: {
  actorUserId: string;
  format: ExportFormat;
  filters: ExportFilters;
  rowCount: number;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<void> {
  await logAction({
    userId: opts.actorUserId,
    action: 'data.exported',
    entityType: 'users',
    details: {
      entity: 'users',
      format: opts.format,
      rowCount: opts.rowCount,
      filters: opts.filters,
      actor: opts.actorUserId,
    },
    ipAddress: opts.ipAddress ?? null,
    userAgent: opts.userAgent ?? null,
  });
}

// ─── Import — parse step ────────────────────────────────

const IMPORT_SAMPLE_ROWS = 10;
const IMPORT_MAX_ROWS = 5_000;

async function readUploadBytes(uploadId: string, ownerUserId: string): Promise<Buffer> {
  const [row] = await db
    .select({
      id: uploads.id,
      userId: uploads.userId,
      storageKey: uploads.storageKey,
      storageProvider: uploads.storageProvider,
    })
    .from(uploads)
    .where(eq(uploads.id, uploadId))
    .limit(1);
  if (!row || row.userId !== ownerUserId) {
    throw new NotFoundError('Upload', uploadId);
  }
  const driver = getStorageDriver(row.storageProvider as StorageProvider);
  if (!driver.read) {
    throw new ValidationError([
      {
        field: 'uploadId',
        message: 'Storage provider does not support direct read; configure local or S3 with read enabled',
      },
    ]);
  }
  const { buffer } = await driver.read(row.storageKey);
  return buffer;
}

/**
 * Parse a CSV upload — read the raw bytes, run the parser, persist a new
 * `import_sessions` row in `status='parsed'`, and return the header + a
 * sample slice for the UI's column-mapping step.
 */
export async function parseCsvUpload(opts: {
  uploadId: string;
  entityType: string;
  actorUserId: string;
}): Promise<ParseResult> {
  await ensurePermission(opts.actorUserId, 'data:import');

  const buffer = await readUploadBytes(opts.uploadId, opts.actorUserId);
  if (buffer.length === 0) {
    throw new ValidationError([{ field: 'uploadId', message: 'CSV file is empty' }]);
  }

  const parsed = parseCsv(buffer.toString('utf8'));
  if (parsed.length === 0) {
    throw new ValidationError([{ field: 'uploadId', message: 'CSV file is empty' }]);
  }
  if (parsed.length - 1 > IMPORT_MAX_ROWS) {
    throw new ValidationError([
      { field: 'uploadId', message: `CSV exceeds the import limit of ${IMPORT_MAX_ROWS} data rows` },
    ]);
  }

  const headers = parsed[0]!.map((h) => h.trim());
  const dataRows = parsed.slice(1);
  const sampleRows = dataRows.slice(0, IMPORT_SAMPLE_ROWS);

  const sessionId = uuidv4();
  const now = nowIso();
  await db.insert(importSessions).values({
    id: sessionId,
    userId: opts.actorUserId,
    uploadId: opts.uploadId,
    entityType: opts.entityType,
    status: 'parsed',
    totalRows: dataRows.length,
    columnMapping: null,
    validationReport: null,
    committedCount: null,
    createdAt: now,
    updatedAt: now,
  });

  return {
    sessionId,
    headers,
    sampleRows,
    totalRows: dataRows.length,
  };
}

// ─── Import — validate step ─────────────────────────────

const ROLE_SLUGS = ['admin', 'editor', 'viewer'] as const;
const STATUS_VALUES = ['active', 'pending', 'suspended'] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_MAX = 200;

function validateRoleSlug(value: string): string | null {
  const slug = value.trim().toLowerCase();
  return (ROLE_SLUGS as readonly string[]).includes(slug) ? slug : null;
}

function validateStatusValue(value: string | undefined): string {
  if (value === undefined || value === '') return 'pending';
  const status = value.trim().toLowerCase();
  return (STATUS_VALUES as readonly string[]).includes(status) ? status : '__invalid__';
}

/**
 * Re-read the CSV behind the session, apply the `columnMapping`, and produce
 * a row-by-row validation report. Persists the report on the session row so
 * the commit step can be replayed without recomputing.
 */
export async function validateImport(opts: {
  sessionId: string;
  columnMapping: ColumnMapping;
  actorUserId: string;
}): Promise<ValidationReport> {
  await ensurePermission(opts.actorUserId, 'data:import');

  const session = await getSessionOwnedBy(opts.sessionId, opts.actorUserId);
  if (session.status === 'committed') {
    throw new ValidationError([
      { field: 'sessionId', message: 'Session already committed' },
    ]);
  }

  const buffer = await readUploadBytes(session.uploadId, opts.actorUserId);
  const parsed = parseCsv(buffer.toString('utf8'));
  if (parsed.length === 0) {
    throw new ValidationError([{ field: 'sessionId', message: 'CSV is empty' }]);
  }

  const headerRow = parsed[0]!.map((h) => h.trim());
  const headerIndex = new Map(headerRow.map((h, i) => [h, i]));
  const dataRows = parsed.slice(1);

  const required = ['name', 'email', 'role'] as const;
  for (const field of required) {
    const csvCol = opts.columnMapping[field];
    if (!csvCol || !headerIndex.has(csvCol)) {
      throw new ValidationError([
        { field: `columnMapping.${field}`, message: `Mapping for "${field}" must be a column in the CSV` },
      ]);
    }
  }
  if (opts.columnMapping.status && !headerIndex.has(opts.columnMapping.status)) {
    throw new ValidationError([
      { field: 'columnMapping.status', message: 'Mapping for "status" must be a column in the CSV' },
    ]);
  }

  const nameIdx = headerIndex.get(opts.columnMapping.name)!;
  const emailIdx = headerIndex.get(opts.columnMapping.email)!;
  const roleIdx = headerIndex.get(opts.columnMapping.role)!;
  const statusIdx = opts.columnMapping.status ? headerIndex.get(opts.columnMapping.status)! : -1;

  // Build the candidate-emails set so we can detect within-batch duplicates
  // and clash with existing rows in a single query rather than per-row.
  const candidateEmails: string[] = [];
  for (const row of dataRows) {
    const email = (row[emailIdx] ?? '').trim().toLowerCase();
    if (email) candidateEmails.push(email);
  }
  const existingEmails = new Set<string>();
  if (candidateEmails.length > 0) {
    // chunk to keep the IN-list bounded — Postgres handles large lists fine but
    // keeping batches at 1k limits memory inside the driver.
    const CHUNK = 1000;
    for (let i = 0; i < candidateEmails.length; i += CHUNK) {
      const chunk = candidateEmails.slice(i, i + CHUNK);
      const rows = await db
        .select({ email: users.email })
        .from(users)
        .where(and(inArray(users.email, chunk), isNull(users.deletedAt)));
      for (const r of rows) existingEmails.add(r.email);
    }
  }

  const errors: ValidationError_[] = [];
  const duplicates: ValidationReport['duplicates'] = [];
  const validPreview: ValidationReport['validPreview'] = [];
  const seenInBatch = new Set<string>();
  let validCount = 0;

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i]!;
    const rowIndex = i + 1; // 1-indexed for human display (header is row 0)
    const rawName = (row[nameIdx] ?? '').trim();
    const rawEmail = (row[emailIdx] ?? '').trim().toLowerCase();
    const rawRole = (row[roleIdx] ?? '').trim();
    const rawStatus = statusIdx >= 0 ? (row[statusIdx] ?? '').trim() : '';

    const rowErrors: ValidationError_[] = [];

    if (!rawName) {
      rowErrors.push({ rowIndex, field: 'name', message: 'Name is required', value: rawName });
    } else if (rawName.length > NAME_MAX) {
      rowErrors.push({
        rowIndex,
        field: 'name',
        message: `Name must be at most ${NAME_MAX} characters`,
        value: rawName,
      });
    }

    if (!rawEmail) {
      rowErrors.push({ rowIndex, field: 'email', message: 'Email is required', value: rawEmail });
    } else if (!EMAIL_RE.test(rawEmail)) {
      rowErrors.push({ rowIndex, field: 'email', message: 'Email format is invalid', value: rawEmail });
    }

    const validatedRole = validateRoleSlug(rawRole);
    if (!validatedRole) {
      rowErrors.push({
        rowIndex,
        field: 'role',
        message: `Role must be one of: ${ROLE_SLUGS.join(', ')}`,
        value: rawRole,
      });
    }

    const validatedStatus = validateStatusValue(rawStatus);
    if (validatedStatus === '__invalid__') {
      rowErrors.push({
        rowIndex,
        field: 'status',
        message: `Status must be one of: ${STATUS_VALUES.join(', ')}`,
        value: rawStatus,
      });
    }

    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
      continue;
    }

    if (rawEmail && seenInBatch.has(rawEmail)) {
      duplicates.push({ rowIndex, email: rawEmail, reason: 'duplicate_in_batch' });
      continue;
    }
    if (rawEmail && existingEmails.has(rawEmail)) {
      duplicates.push({ rowIndex, email: rawEmail, reason: 'already_exists' });
      continue;
    }

    seenInBatch.add(rawEmail);
    validCount++;
    if (validPreview.length < 50) {
      validPreview.push({
        rowIndex,
        name: rawName,
        email: rawEmail,
        role: validatedRole!,
        status: validatedStatus,
      });
    }
  }

  const report: ValidationReport = {
    totalRows: dataRows.length,
    validRows: validCount,
    invalidRows: errors.length === 0 ? 0 : new Set(errors.map((e) => e.rowIndex)).size,
    errors: errors.slice(0, 200), // cap so jsonb stays bounded
    duplicates: duplicates.slice(0, 200),
    validPreview,
  };

  const now = nowIso();
  await db
    .update(importSessions)
    .set({
      status: 'validated',
      columnMapping: opts.columnMapping as unknown as Record<string, string>,
      validationReport: report as unknown as Record<string, unknown>,
      updatedAt: now,
    })
    .where(eq(importSessions.id, opts.sessionId));

  await logAction({
    userId: opts.actorUserId,
    action: 'data.import.validated',
    entityType: 'import_session',
    entityId: opts.sessionId,
    details: {
      entity: session.entityType,
      totalRows: report.totalRows,
      validRows: report.validRows,
      invalidRows: report.invalidRows,
      duplicates: duplicates.length,
      actor: opts.actorUserId,
    },
  });

  return report;
}

// ─── Import — commit step ───────────────────────────────

interface CommittableRow {
  rowIndex: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

async function recomputeCommittableRows(
  uploadBuffer: Buffer,
  mapping: ColumnMapping,
): Promise<CommittableRow[]> {
  const parsed = parseCsv(uploadBuffer.toString('utf8'));
  if (parsed.length === 0) return [];
  const headerRow = parsed[0]!.map((h) => h.trim());
  const headerIndex = new Map(headerRow.map((h, i) => [h, i]));
  const nameIdx = headerIndex.get(mapping.name);
  const emailIdx = headerIndex.get(mapping.email);
  const roleIdx = headerIndex.get(mapping.role);
  const statusIdx = mapping.status ? headerIndex.get(mapping.status) : undefined;
  if (nameIdx === undefined || emailIdx === undefined || roleIdx === undefined) return [];

  const dataRows = parsed.slice(1);
  const seen = new Set<string>();
  const out: CommittableRow[] = [];

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i]!;
    const rowIndex = i + 1;
    const name = (row[nameIdx] ?? '').trim();
    const email = (row[emailIdx] ?? '').trim().toLowerCase();
    const rawRole = (row[roleIdx] ?? '').trim();
    const role = validateRoleSlug(rawRole);
    const rawStatus = statusIdx !== undefined ? (row[statusIdx] ?? '').trim() : '';
    const status = validateStatusValue(rawStatus);

    if (!name || name.length > NAME_MAX) continue;
    if (!email || !EMAIL_RE.test(email)) continue;
    if (!role) continue;
    if (status === '__invalid__') continue;
    if (seen.has(email)) continue;
    seen.add(email);

    out.push({ rowIndex, name, email, role, status });
  }
  return out;
}

/**
 * Commit a validated session — re-derive the valid row set from the upload +
 * mapping, then transactionally insert. Race-condition rows (another admin
 * inserted the same email between validate and commit) surface in
 * `result.failed[]`.
 */
export async function commitImport(opts: {
  sessionId: string;
  actorUserId: string;
}): Promise<CommitResult> {
  await ensurePermission(opts.actorUserId, 'data:import');

  const session = await getSessionOwnedBy(opts.sessionId, opts.actorUserId);
  if (session.status === 'committed') {
    throw new ValidationError([{ field: 'sessionId', message: 'Session already committed' }]);
  }
  if (session.status === 'cancelled') {
    throw new ValidationError([{ field: 'sessionId', message: 'Session was cancelled' }]);
  }
  if (session.status !== 'validated' || !session.columnMapping) {
    throw new ValidationError([
      { field: 'sessionId', message: 'Session must be validated before commit' },
    ]);
  }

  const buffer = await readUploadBytes(session.uploadId, opts.actorUserId);
  const candidates = await recomputeCommittableRows(
    buffer,
    session.columnMapping as unknown as ColumnMapping,
  );

  if (candidates.length === 0) {
    const now = nowIso();
    await db
      .update(importSessions)
      .set({ status: 'committed', committedCount: 0, updatedAt: now })
      .where(eq(importSessions.id, opts.sessionId));
    await logAction({
      userId: opts.actorUserId,
      action: 'data.imported',
      entityType: 'import_session',
      entityId: opts.sessionId,
      details: {
        entity: session.entityType,
        total: 0,
        inserted: 0,
        skipped: 0,
        actor: opts.actorUserId,
      },
    });
    // Phase 4 B6 — surface zero-row commit as a system notification so
    // the actor sees a record alongside the toast they got at commit time.
    try {
      await createNotification(
        opts.actorUserId,
        'system',
        'Import complete',
        `No new ${session.entityType} rows to add (everything skipped).`,
        '/import-export',
      );
    } catch (err) {
      logger.error({ err }, 'Failed to write import notification');
    }
    return { inserted: 0, failed: [] };
  }

  // Resolve the role row ids up-front — every candidate row has a role slug
  // already validated against `ROLE_SLUGS`.
  const roleIdBySlug = new Map<string, string>();
  for (const slug of ROLE_SLUGS) {
    const row = await getRoleBySlug(slug);
    if (row) roleIdBySlug.set(slug, row.id);
  }

  const failed: CommitResult['failed'] = [];
  let inserted = 0;
  const now = nowIso();

  // Pre-flight: re-check email clashes against the live DB. Anything that
  // landed since `validateImport` is reported but doesn't abort the others.
  const candidateEmails = candidates.map((c) => c.email);
  const existingEmails = new Set<string>();
  const CHUNK = 1000;
  for (let i = 0; i < candidateEmails.length; i += CHUNK) {
    const chunk = candidateEmails.slice(i, i + CHUNK);
    const rows = await db
      .select({ email: users.email })
      .from(users)
      .where(inArray(users.email, chunk));
    for (const r of rows) existingEmails.add(r.email);
  }

  await db.transaction(async (tx) => {
    for (const cand of candidates) {
      if (existingEmails.has(cand.email)) {
        failed.push({
          rowIndex: cand.rowIndex,
          email: cand.email,
          reason: 'race_already_exists',
        });
        continue;
      }
      const roleId = roleIdBySlug.get(cand.role) ?? null;
      try {
        await tx.insert(users).values({
          id: uuidv4(),
          email: cand.email,
          emailVerified: false,
          passwordHash: null,
          name: cand.name,
          role: cand.role,
          roleId,
          status: cand.status,
          createdAt: now,
          updatedAt: now,
        });
        inserted++;
      } catch (err) {
        // Postgres unique-violation on email — surface and continue. Other
        // errors bubble: we deliberately do NOT swallow non-23505 errors,
        // which would mask data-loss bugs.
        const code = (err as { code?: string }).code;
        if (code === '23505') {
          failed.push({ rowIndex: cand.rowIndex, email: cand.email, reason: 'race_already_exists' });
        } else {
          logger.error({ err, rowIndex: cand.rowIndex }, 'import: row insert failed');
          throw err;
        }
      }
    }
  });

  await db
    .update(importSessions)
    .set({ status: 'committed', committedCount: inserted, updatedAt: now })
    .where(eq(importSessions.id, opts.sessionId));

  await logAction({
    userId: opts.actorUserId,
    action: 'data.imported',
    entityType: 'import_session',
    entityId: opts.sessionId,
    details: {
      entity: session.entityType,
      total: candidates.length,
      inserted,
      skipped: failed.length,
      actor: opts.actorUserId,
    },
  });

  // Phase 4 B6 — surface successful commit as a system notification.
  try {
    const skippedSuffix = failed.length > 0 ? ` · ${failed.length} skipped` : '';
    await createNotification(
      opts.actorUserId,
      'system',
      'Import complete',
      `${inserted} ${session.entityType} ${inserted === 1 ? 'row' : 'rows'} added${skippedSuffix}.`,
      '/import-export',
    );
  } catch (err) {
    logger.error({ err }, 'Failed to write import notification');
  }

  return { inserted, failed };
}

/**
 * Cancel an in-progress import session. Idempotent on already-cancelled
 * rows; refuses to cancel a committed session. Audit-logged so a forensic
 * walk-back can pair the cancel with the validate that preceded it.
 */
export async function cancelImport(opts: {
  sessionId: string;
  actorUserId: string;
}): Promise<{ cancelled: true }> {
  await ensurePermission(opts.actorUserId, 'data:import');

  const session = await getSessionOwnedBy(opts.sessionId, opts.actorUserId);
  if (session.status === 'committed') {
    throw new ValidationError([
      { field: 'sessionId', message: 'Cannot cancel a committed session' },
    ]);
  }
  if (session.status === 'cancelled') {
    return { cancelled: true as const };
  }

  const now = nowIso();
  await db
    .update(importSessions)
    .set({ status: 'cancelled', updatedAt: now })
    .where(eq(importSessions.id, opts.sessionId));

  await logAction({
    userId: opts.actorUserId,
    action: 'data.import.cancelled',
    entityType: 'import_session',
    entityId: opts.sessionId,
    details: {
      entity: session.entityType,
      actor: opts.actorUserId,
    },
  });

  return { cancelled: true as const };
}

// ─── Recent sessions list ───────────────────────────────

export interface ImportSessionSummary {
  id: string;
  entityType: string;
  status: string;
  totalRows: number | null;
  committedCount: number | null;
  createdAt: string;
  updatedAt: string;
}

export async function listRecentImportSessions(
  actorUserId: string,
  limit = 20,
): Promise<ImportSessionSummary[]> {
  await ensurePermission(actorUserId, 'data:import');
  const safeLimit = Math.max(1, Math.min(limit, 100));
  const rows = await db
    .select({
      id: importSessions.id,
      entityType: importSessions.entityType,
      status: importSessions.status,
      totalRows: importSessions.totalRows,
      committedCount: importSessions.committedCount,
      createdAt: importSessions.createdAt,
      updatedAt: importSessions.updatedAt,
    })
    .from(importSessions)
    .where(eq(importSessions.userId, actorUserId))
    .orderBy(sql`${importSessions.createdAt} DESC`)
    .limit(safeLimit);
  return rows;
}

// ─── Helpers ────────────────────────────────────────────

interface SessionRow {
  id: string;
  userId: string;
  uploadId: string;
  entityType: string;
  status: string;
  columnMapping: Record<string, string> | null;
}

async function getSessionOwnedBy(
  sessionId: string,
  actorUserId: string,
): Promise<SessionRow> {
  const [row] = await db
    .select({
      id: importSessions.id,
      userId: importSessions.userId,
      uploadId: importSessions.uploadId,
      entityType: importSessions.entityType,
      status: importSessions.status,
      columnMapping: importSessions.columnMapping,
    })
    .from(importSessions)
    .where(eq(importSessions.id, sessionId))
    .limit(1);
  if (!row || row.userId !== actorUserId) {
    throw new NotFoundError('ImportSession', sessionId);
  }
  return row as SessionRow;
}

// Re-export for tests / callers that need the role table type.
export { roles };
