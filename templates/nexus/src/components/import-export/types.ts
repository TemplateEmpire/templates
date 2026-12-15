/**
 * Shared client-side types for the Phase 4 B4 import/export UI. Mirrors the
 * JSON shapes the /api/admin/users/export and /api/admin/users/import/*
 * routes return.
 */
export type ExportFormat = 'csv' | 'json';

export interface ParseResultPayload {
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

export interface ValidationErrorEntry {
  rowIndex: number;
  field: string;
  message: string;
  value: string;
}

export interface DuplicateEntry {
  rowIndex: number;
  email: string;
  reason: 'duplicate_in_batch' | 'already_exists';
}

export interface ValidationReportPayload {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  errors: ValidationErrorEntry[];
  duplicates: DuplicateEntry[];
  validPreview: Array<{
    rowIndex: number;
    name: string;
    email: string;
    role: string;
    status: string;
  }>;
}

export interface CommitResultPayload {
  inserted: number;
  failed: Array<{ rowIndex: number; email: string; reason: string }>;
}

export interface ImportSessionSummary {
  id: string;
  entityType: string;
  status: 'parsed' | 'validated' | 'committed' | 'cancelled' | string;
  totalRows: number | null;
  committedCount: number | null;
  createdAt: string;
  updatedAt: string;
}
