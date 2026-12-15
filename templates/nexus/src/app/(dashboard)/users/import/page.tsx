import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ImportFlow } from '@/components/import-export/import-flow';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';

export const metadata = {
  title: 'Import users',
  description: 'Bulk-import users from a CSV file with mapping and preview.',
};

/**
 * /users/import — three-step CSV import flow (upload → map → review & commit).
 *
 * Server component renders the page chrome + back link; the multi-step
 * interactive flow is delegated to the `ImportFlow` client component, which
 * handles its own auth state and per-step state machine.
 *
 * Permissions are enforced server-side at each API endpoint (`data:import`).
 * The page itself doesn't gate — a non-admin who navigates here will see
 * 403 errors from the upload-step's first POST.
 */
export default function ImportUsersPage() {
  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Users', href: '/users' }, { label: 'Import' }]} />
      <header className="space-y-3">
        <Link
          href="/users"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to users
        </Link>
        <div>
          <h1 className="font-display text-2xl tracking-tight">
            Import users
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Upload a CSV, map the columns to user fields, then review the
            validation report before committing. Invalid and duplicate rows
            are surfaced before any database write; only the valid rows are
            inserted.
          </p>
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Bulk import</CardTitle>
          <CardDescription>
            New users will be created in the <code className="text-xs">pending</code> state by
            default unless your CSV provides a status column. They will
            receive no email until you trigger an invitation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ImportFlow />
        </CardContent>
      </Card>
    </div>
  );
}
