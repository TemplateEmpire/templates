import { UsersAdmin } from '@/components/users/users-admin';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';

export const metadata = {
  title: 'User Management',
  description: 'Invite, manage, and audit user accounts.',
};

/**
 * /users — admin user-management surface (Phase 4 B2).
 *
 * Server component renders the page chrome (h1, intro), then delegates the
 * interactive table + modals + drawer to the `UsersAdmin` client component.
 * The component handles its own data fetching via the in-memory auth hook;
 * keeping the initial fetch on the client lets the table react to auth state
 * (silent refresh on mount) without forcing the page into a Suspense
 * boundary that would block the chrome from rendering.
 */
export default function UsersPage() {
  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Users' }]} />
      <header>
        <h1 className="font-display text-2xl tracking-tight">
          User Management
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Invite users, change roles, suspend or delete accounts, and force-logout
          on demand. Every write is recorded in the audit log for compliance.
        </p>
      </header>

      <UsersAdmin />
    </div>
  );
}
