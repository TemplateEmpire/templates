import { Badge } from "@/components/ui/badge";
import type { ShipmentStatus } from "@/lib/mock-data";
import type { BadgeProps } from "@/components/ui/badge";

const STATUS_CONFIG: Record<
  ShipmentStatus,
  { label: string; variant: BadgeProps["variant"]; dot: string }
> = {
  pending: {
    label: "Pending",
    variant: "blue",
    dot: "bg-[var(--accent)]",
  },
  "picked-up": {
    label: "Picked up",
    variant: "blue",
    dot: "bg-[var(--status-picked-up-text)]",
  },
  "in-transit": {
    label: "In transit",
    variant: "blue",
    dot: "bg-[var(--accent)]",
  },
  customs: {
    label: "Customs",
    variant: "warning",
    dot: "bg-[var(--status-customs-text)]",
  },
  "out-for-delivery": {
    label: "Out for delivery",
    variant: "blue",
    dot: "bg-[var(--accent)] animate-pulse",
  },
  delivered: {
    label: "Delivered",
    variant: "success",
    dot: "bg-[var(--stock-healthy)]",
  },
  delayed: {
    label: "Delayed",
    variant: "warning",
    dot: "bg-[var(--status-delayed-text)] animate-pulse",
  },
  failed: {
    label: "Failed",
    variant: "destructive",
    dot: "bg-[var(--stock-critical)]",
  },
};

interface ShipmentStatusBadgeProps {
  status: ShipmentStatus;
  className?: string;
}

export function ShipmentStatusBadge({ status, className }: ShipmentStatusBadgeProps) {
  const cfg = STATUS_CONFIG[status];
  return (
    <Badge variant={cfg.variant} className={className}>
      <span className={`size-1.5 rounded-full ${cfg.dot}`} aria-hidden="true" />
      {cfg.label}
    </Badge>
  );
}

export function shipmentStatusLabel(status: ShipmentStatus): string {
  return STATUS_CONFIG[status].label;
}
