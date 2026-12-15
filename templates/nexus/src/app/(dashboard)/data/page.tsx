import Link from 'next/link';
import { Activity, Database, FileDown, ScrollText, Users } from 'lucide-react';
import { UsersAdmin } from '@/components/users/users-admin';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata = {
  title: 'Data Tables',
  description: 'Configurable data tables with sort, filter, and bulk actions.',
};

const tableSurfaces = [
  {
    label: 'Users',
    href: '/users',
    detail: 'Search, filters, inline role edits, bulk status changes, delete, and row actions.',
    Icon: Users,
  },
  {
    label: 'Import',
    href: '/users/import',
    detail: 'CSV parse, column mapping, validation preview, commit, and session history.',
    Icon: FileDown,
  },
  {
    label: 'Audit Log',
    href: '/audit-log',
    detail: 'Server-side timeline with actor, entity, action, date range, and export controls.',
    Icon: ScrollText,
  },
  {
    label: 'Analytics',
    href: '/analytics',
    detail: 'Database-backed operational metrics with export-ready reporting views.',
    Icon: Activity,
  },
] as const;

export default function DataPage() {
  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Data' }]} />

      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-md border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium uppercase tracking-wider text-accent">
            <Database className="size-3.5" />
            Operations
          </div>
          <h1 className="font-display text-2xl tracking-tight">
            Data Tables
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
            Work with the database-backed admin surfaces that ship in Admin Dashboard:
            server-side search, typed filters, pagination, inline edits, import,
            export, and audit-backed row operations.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/users/import">
            <FileDown className="size-4" />
            Import CSV
          </Link>
        </Button>
      </header>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {tableSurfaces.map(({ label, href, detail, Icon }) => (
          <Card key={href}>
            <CardHeader className="space-y-3">
              <div className="flex size-9 items-center justify-center rounded-md bg-accent/10 text-accent">
                <Icon className="size-4" />
              </div>
              <div>
                <CardTitle className="text-base">{label}</CardTitle>
                <CardDescription>{detail}</CardDescription>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Users Data Table</CardTitle>
          <CardDescription>
            The primary Admin Dashboard data table exposes the CRUD workflow developers extend
            for their own operational entities.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UsersAdmin />
        </CardContent>
      </Card>
    </div>
  );
}
