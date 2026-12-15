/**
 * Mock fixture for DataTable component tests + dev reference.
 * Lives under tests/ so the fixture itself is governed by the same lifecycle
 * as the test that consumes it (the packager keeps tests/ in the developer ZIP
 * by design; nothing in this file leaks into runtime code paths).
 */
import type { DataTableColumn, DataTableResult } from '@/lib/data-table/types';

export interface SampleUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  active: boolean;
}

export const sampleColumns: DataTableColumn<SampleUser>[] = [
  { id: 'name', label: 'Name', type: 'string' },
  { id: 'email', label: 'Email', type: 'string' },
  { id: 'role', label: 'Role', type: 'enum', enumValues: ['admin', 'user'] as const },
  { id: 'active', label: 'Active', type: 'boolean', sortable: false },
];

export function buildSampleResult(items: SampleUser[], page = 1, pageSize = 25): DataTableResult<SampleUser> {
  return {
    items,
    meta: {
      total: items.length,
      page,
      pageSize,
      hasMore: page * pageSize < items.length,
    },
  };
}

export const sampleUsers: SampleUser[] = [
  { id: 'u1', email: 'alice@example.com', name: 'Alice Anderson', role: 'admin', active: true },
  { id: 'u2', email: 'bob@example.com', name: 'Bob Brown', role: 'user', active: true },
  { id: 'u3', email: 'carol@example.com', name: 'Carol Chen', role: 'user', active: false },
];

