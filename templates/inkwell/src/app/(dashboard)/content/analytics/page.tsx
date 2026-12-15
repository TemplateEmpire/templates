import { CmsContentAnalytics } from '@/components/cms/CmsContentAnalytics';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';

export default function ContentAnalyticsPage(): React.ReactElement {
  return (
    <div className="space-y-4">
      <Breadcrumbs items={[
        { label: 'Content', href: '/content' },
        { label: 'Analytics' },
      ]} />
      <CmsContentAnalytics />
    </div>
  );
}
