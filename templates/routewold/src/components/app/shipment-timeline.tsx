import { CheckCircle2, Clock, MapPin, Circle } from "lucide-react";
import type { Shipment } from "@/lib/mock-data";
import { ShipmentStatusBadge } from "@/components/app/shipment-status-badge";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface ShipmentTimelineProps {
  shipment: Shipment;
  className?: string;
}

export function ShipmentTimeline({ shipment, className }: ShipmentTimelineProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-mono text-[var(--text-tertiary)] mb-0.5">
            Tracking ID
          </p>
          <p className="font-mono font-medium text-[var(--text-primary)]">
            {shipment.trackingId}
          </p>
        </div>
        <ShipmentStatusBadge status={shipment.status} />
      </div>

      {/* Meta */}
      <div className="grid grid-cols-3 gap-3 text-xs">
        <div>
          <p className="text-[var(--text-tertiary)] mb-0.5">Description</p>
          <p className="text-[var(--text-primary)] font-medium truncate">
            {shipment.description}
          </p>
        </div>
        <div>
          <p className="text-[var(--text-tertiary)] mb-0.5">Route</p>
          <div className="flex items-center gap-1 text-[var(--text-primary)] font-medium">
            <MapPin className="size-3 shrink-0 text-[var(--text-tertiary)]" aria-hidden="true" />
            <span className="truncate">
              {shipment.originCity} → {shipment.destinationCity}
            </span>
          </div>
        </div>
        <div>
          <p className="text-[var(--text-tertiary)] mb-0.5">Est. Delivery</p>
          <p className="text-[var(--text-primary)] font-medium font-mono">
            {formatDate(shipment.estimatedDelivery)}
          </p>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative pl-6 border-l border-[var(--border-default)]" role="list" aria-label="Shipment events">
        {shipment.events.map((event, i) => {
          const isLast = i === shipment.events.length - 1;
          const isDelivered = event.status === "delivered";
          const isDelayed = event.status === "delayed" || event.status === "customs";

          return (
            <div
              key={i}
              role="listitem"
              className={cn("relative pb-4", isLast && "pb-0")}
            >
              {/* Node */}
              <div className="absolute -left-[1.45rem] top-0.5 flex items-center justify-center size-4 rounded-full bg-[var(--bg-surface)] border border-[var(--border-default)]">
                {isDelivered ? (
                  <CheckCircle2 className="size-3.5 text-[var(--stock-healthy)]" aria-hidden="true" />
                ) : isDelayed ? (
                  <Clock className="size-3.5 text-[var(--status-delayed-text)]" aria-hidden="true" />
                ) : isLast ? (
                  <Circle className="size-3 text-[var(--accent-text)] fill-[var(--accent)]" aria-hidden="true" />
                ) : (
                  <Circle className="size-3 text-[var(--text-tertiary)] fill-[var(--text-tertiary)]" aria-hidden="true" />
                )}
              </div>

              {/* Content */}
              <div className="pl-2">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {event.note}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-xs font-mono text-[var(--text-tertiary)]">
                    {event.location}
                  </p>
                  <span className="text-[var(--border-strong)]">·</span>
                  <p className="text-xs font-mono text-[var(--text-tertiary)]">
                    {new Date(event.timestamp).toLocaleString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "UTC",
                    })}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
