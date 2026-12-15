import { Suspense } from 'react';
import { listDistinctAuditActions } from '@/services/audit.service';
import { AuditLogAdmin } from '@/components/audit/audit-log-admin';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';

/**
 * /audit-log — Phase 4 B5 admin viewer.
 *
 * Server component fetches the available action slugs once at render time
 * (cheap distinct query) and hands them to the client `<AuditLogAdmin>` so
 * the action filter renders without a second round-trip.
 *
 * `<Suspense>` boundary is required by `useDataTableQuery({ syncToUrl })`,
 * which reads `window.location.search` on first render.
 */
export const dynamic = 'force-dynamic';

export default async function AuditLogPage() {
  let availableActions: string[] = [];
  try {
    availableActions = await listDistinctAuditActions();
  } catch {
    // The page is functional without the pre-loaded list; the filter dropdown
    // simply shows "No actions recorded yet". Refresh once data appears.
    availableActions = [];
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Audit log' }]} />
      <div>
        <h1 className="font-display text-2xl tracking-tight">
          Audit Log
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          A forensic record of admin and system actions, with side-by-side diffs
          on data changes.
        </p>
      </div>
      <Suspense fallback={<AuditLogSkeleton />}>
        <AuditLogAdmin availableActions={availableActions} />
      </Suspense>
    </div>
  );
}

function AuditLogSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-8 w-48 animate-pulse rounded bg-muted" />
      <div className="h-96 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}
