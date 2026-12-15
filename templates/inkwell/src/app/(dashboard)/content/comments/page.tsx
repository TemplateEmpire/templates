import { CmsCommentModeration } from '@/components/cms/CmsCommentModeration';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';

export default function ContentCommentsPage(): React.ReactElement {
  return (
    <div className="space-y-4">
      <Breadcrumbs items={[
        { label: 'Content', href: '/content' },
        { label: 'Comments' },
      ]} />
      <CmsCommentModeration />
    </div>
  );
}
