import { Badge } from "@/components/ui/badge";
import type { VehicleStatus } from "@/lib/mock-data";
import type { BadgeProps } from "@/components/ui/badge";

const VS_CONFIG: Record<
  VehicleStatus,
  { label: string; variant: BadgeProps["variant"] }
> = {
  active: { label: "Active", variant: "success" },
  idle: { label: "Idle", variant: "default" },
  maintenance: { label: "Maintenance", variant: "warning" },
  offline: { label: "Offline", variant: "destructive" },
};

interface VehicleStatusBadgeProps {
  status: VehicleStatus;
  className?: string;
}

export function VehicleStatusBadge({ status, className }: VehicleStatusBadgeProps) {
  const cfg = VS_CONFIG[status];
  return (
    <Badge variant={cfg.variant} className={className}>
      {cfg.label}
    </Badge>
  );
}
