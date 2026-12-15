import { RolesAdmin } from '@/components/users/roles-admin';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';

export const metadata = {
  title: 'Role Management',
  description: 'Predefined roles and permission assignments.',
};

/**
 * /roles — predefined role + permission matrix viewer (Phase 4 B2).
 *
 * Admin Dashboard ships three system roles (Admin / Editor / Viewer) with a flat,
 * non-editable matrix. The card grid + matrix modal lives in `RolesAdmin`
 * (client component); custom-role authoring is a TP02 feature deliberately
 * out of scope.
 */
export default function RolesPage() {
  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Roles' }]} />
      <header>
        <h1 className="font-display text-2xl tracking-tight">
          Role Management
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Three predefined roles ship with the Lite tier. Inspect each role&apos;s
          permission matrix and see how many users are assigned. Editing the matrix
          and authoring custom roles is a Pro-tier feature.
        </p>
      </header>

      <RolesAdmin />
    </div>
  );
}
