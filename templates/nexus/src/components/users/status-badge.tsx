import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { AdminUserStatus } from './types';

const STATUS_STYLES: Record<AdminUserStatus, string> = {
  active: 'border-status-success/40 text-status-success',
  pending: 'border-warning/40 text-warning',
  suspended: 'border-status-danger/40 text-status-danger',
};

const STATUS_LABELS: Record<AdminUserStatus, string> = {
  active: 'Active',
  pending: 'Pending',
  suspended: 'Suspended',
};

export function StatusBadge({
  status,
  className,
}: {
  status: AdminUserStatus;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn(STATUS_STYLES[status], className)}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
