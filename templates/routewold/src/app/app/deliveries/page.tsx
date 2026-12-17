import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { DELIVERIES, DRIVERS, VEHICLES, SHIPMENTS } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { User, Truck, MapPin, FileSignature, Camera, Barcode } from "lucide-react";

export const metadata: Metadata = {
  title: "Deliveries",
  description: "Track deliveries with proof-of-delivery capture and status tracking.",
};

const POD_ICONS = { signature: FileSignature, photo: Camera, barcode: Barcode };

export default function DeliveriesPage() {
  const delivered = DELIVERIES.filter((d) => d.status === "delivered").length;
  const inProgress = DELIVERIES.filter((d) => d.status === "in-progress").length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-2xl)" }}>Deliveries</h1>
          <p className="text-sm text-[var(--text-tertiary)] mt-0.5">{DELIVERIES.length} delivery records</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="success">{delivered} Delivered</Badge>
          <Badge variant="blue">{inProgress} In Progress</Badge>
        </div>
      </div>

      {/* Delivery cards */}
      <div className="space-y-3">
        {DELIVERIES.map((delivery) => {
          const driver = DRIVERS.find((d) => d.id === delivery.driverId);
          const vehicle = VEHICLES.find((v) => v.id === delivery.vehicleId);
          const shipment = SHIPMENTS.find((s) => s.id === delivery.shipmentId);
          const PodIcon = delivery.proofType ? POD_ICONS[delivery.proofType] : null;

          return (
            <div key={delivery.id} className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={
                      delivery.status === "delivered" ? "success" :
                      delivery.status === "in-progress" ? "blue" :
                      delivery.status === "attempted" ? "warning" : "default"
                    }>
                      {delivery.status}
                    </Badge>
                    <span className="font-mono text-xs text-[var(--text-tertiary)]">{shipment?.trackingId ?? delivery.shipmentId}</span>
                  </div>
                  <p className="text-sm text-[var(--text-primary)]">{shipment?.description ?? "Shipment"}</p>
                  <div className="flex flex-wrap gap-4 text-xs text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1"><MapPin className="size-3" aria-hidden="true" />{delivery.address}</span>
                    <span className="flex items-center gap-1"><User className="size-3" aria-hidden="true" />{driver?.name ?? "-"}</span>
                    <span className="flex items-center gap-1"><Truck className="size-3" aria-hidden="true" />{vehicle?.identifier ?? "-"}</span>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  {delivery.deliveredAt && (
                    <p className="font-mono text-xs text-[var(--text-tertiary)]">{formatDate(delivery.deliveredAt)}</p>
                  )}
                  {delivery.signedBy && (
                    <p className="text-xs text-[var(--text-secondary)]">Signed: {delivery.signedBy}</p>
                  )}
                  {PodIcon && (
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--accent-text)]">
                      <PodIcon className="size-3" aria-hidden="true" />
                      {delivery.proofType}
                    </span>
                  )}
                </div>
              </div>
              {delivery.notes && (
                <p className="text-xs text-[var(--text-tertiary)] mt-2 pt-2 border-t border-[var(--border-subtle)]">{delivery.notes}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
