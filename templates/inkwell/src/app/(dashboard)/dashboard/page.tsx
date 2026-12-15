import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { CmsAdminConsole } from '@/components/cms/CmsAdminConsole';

export default function DashboardPage(): React.ReactElement {
  return (
    <div className="space-y-4">
      <Breadcrumbs items={[{ label: 'Content studio' }]} />
      <CmsAdminConsole />
    </div>
  );
}
