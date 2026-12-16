"use client";
import Link from "next/link";

import { useState } from "react";
import { ShipmentStatusBadge } from "@/components/app/shipment-status-badge";
import { ShipmentTimeline } from "@/components/app/shipment-timeline";
import { SHIPMENTS } from "@/lib/mock-data";
import type { ShipmentStatus } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { Package, ChevronDown, ChevronUp, MapPin } from "lucide-react";

const FILTER_OPTIONS: Array<{ label: string; value: ShipmentStatus | "all" }> = [
  { label: "All", value: "all" },
  { label: "In Transit", value: "in-transit" },
  { label: "Delivered", value: "delivered" },
  { label: "Delayed", value: "delayed" },
  { label: "Pending", value: "pending" },
];

export default function ShipmentsPage() {
  const [activeFilter, setActiveFilter] = useState<ShipmentStatus | "all">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = activeFilter === "all"
    ? SHIPMENTS
    : SHIPMENTS.filter((s) => s.status === activeFilter);

  const counts: Record<string, number> = { all: SHIPMENTS.length };
  SHIPMENTS.forEach((s) => {
    counts[s.status] = (counts[s.status] ?? 0) + 1;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            className="font-bold text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-2xl)" }}
          >
            Shipments
          </h1>
          <p className="text-sm text-[var(--text-tertiary)] mt-0.5">
            {SHIPMENTS.length} total shipments
          </p>
        </div>
      </div>

      {/* Filter toggle group — aria-pressed on plain buttons avoids the
          partial ARIA tabs pattern (no tabpanel / roving tabindex would
          mislead AT). SC 4.1.2 Name, Role, Value. */}
      <div className="flex flex-wrap gap-2" aria-label="Filter shipments by status" role="group">
        {FILTER_OPTIONS.map(({ label, value }) => (
          <button
            key={value}
            type="button"
            aria-pressed={activeFilter === value}
            onClick={() => setActiveFilter(value)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] ${
              activeFilter === value
                ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-[0_0_12px_var(--accent-glow)]"
                : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]"
            }`}
          >
            {label}
            {counts[value] !== undefined && (
              <span className={`text-xs ${activeFilter === value ? "opacity-80" : "text-[var(--text-tertiary)]"}`}>
                {counts[value]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Shipment list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] py-16 text-center">
            <Package className="size-10 text-[var(--text-tertiary)] mx-auto mb-3" aria-hidden="true" />
            <p className="text-sm text-[var(--text-secondary)]">No shipments match this filter.</p>
          </div>
        )}

        {filtered.map((shipment) => {
          const isExpanded = expandedId === shipment.id;

          return (
            <div
              key={shipment.id}
              className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden transition-colors"
            >
              {/* Shipment row */}
              <button
                className="w-full text-left px-5 py-4 hover:bg-[var(--bg-elevated)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--border-focus)]"
                aria-expanded={isExpanded}
                aria-controls={`timeline-${shipment.id}`}
                onClick={() => setExpandedId(isExpanded ? null : shipment.id)}
              >
                <div className="flex flex-wrap items-center gap-4">
                  {/* Tracking ID */}
                  <div className="flex items-center gap-2 min-w-[160px]">
                    <Package className="size-4 text-[var(--text-tertiary)] flex-shrink-0" aria-hidden="true" />
                    <span className="font-mono text-sm font-medium text-[var(--text-primary)]">
                      {shipment.trackingId}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-[var(--text-secondary)] flex-1 min-w-[140px] truncate">
                    {shipment.description}
                  </p>

                  {/* Route */}
                  <span className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] min-w-[160px]">
                    <MapPin className="size-3 text-[var(--text-tertiary)] flex-shrink-0" aria-hidden="true" />
                    <span className="truncate">{shipment.originCity} → {shipment.destinationCity}</span>
                  </span>

                  {/* Status + ETA */}
                  <div className="flex items-center gap-3 ml-auto">
                    <ShipmentStatusBadge status={shipment.status} />
                    {shipment.estimatedDelivery && (
                      <span className="font-mono text-xs text-[var(--text-tertiary)] hidden sm:block">
                        ETA {formatDate(shipment.estimatedDelivery)}
                      </span>
                    )}
                    {isExpanded
                      ? <ChevronUp className="size-4 text-[var(--text-tertiary)]" aria-hidden="true" />
                      : <ChevronDown className="size-4 text-[var(--text-tertiary)]" aria-hidden="true" />
                    }
                  </div>
                </div>
              </button>

              {/* Expanded timeline */}
              {isExpanded && (
                <div
                  id={`timeline-${shipment.id}`}
                  className="border-t border-[var(--border-subtle)] px-5 py-5"
                >
                  <ShipmentTimeline shipment={shipment} />
                  <div className="mt-4 flex justify-end">
                    <Link
                      href={`/app/shipments/${shipment.trackingId}/`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-default)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      Open full record
                      <ChevronDown className="size-3 -rotate-90" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
