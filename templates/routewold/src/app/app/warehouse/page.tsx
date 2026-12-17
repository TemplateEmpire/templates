import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { StockBar } from "@/components/app/stock-bar";
import { WAREHOUSE_ITEMS, ALERTS } from "@/lib/mock-data";
import { formatDate, formatWeight } from "@/lib/utils";
import { AlertTriangle, Package } from "lucide-react";

export const metadata: Metadata = {
  title: "Warehouse Inventory",
  description: "Real-time warehouse stock levels and inventory management.",
};

export default function WarehousePage() {
  const criticalAlerts = ALERTS.filter((a) => a.severity === "critical" && !a.acknowledged).length;

  // Sort: critical first, then low, then healthy
  const sortedItems = [...WAREHOUSE_ITEMS].sort((a, b) => {
    const levelA = a.quantityOnHand < a.minStockLevel ? 0 : a.quantityOnHand < a.minStockLevel * 1.5 ? 1 : 2;
    const levelB = b.quantityOnHand < b.minStockLevel ? 0 : b.quantityOnHand < b.minStockLevel * 1.5 ? 1 : 2;
    return levelA - levelB;
  });

  const criticalItems = sortedItems.filter((i) => i.quantityOnHand < i.minStockLevel).length;
  const lowItems = sortedItems.filter(
    (i) => i.quantityOnHand >= i.minStockLevel && i.quantityOnHand < i.minStockLevel * 1.5
  ).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1
            className="font-bold text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-2xl)" }}
          >
            Warehouse Inventory
          </h1>
          <p className="text-sm text-[var(--text-tertiary)] mt-0.5">
            {WAREHOUSE_ITEMS.length} SKUs tracked across all zones
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {criticalItems > 0 && (
            <Badge variant="destructive" className="gap-1.5">
              <AlertTriangle className="size-3" aria-hidden="true" />
              {criticalItems} Critical
            </Badge>
          )}
          {lowItems > 0 && (
            <Badge variant="warning">{lowItems} Low Stock</Badge>
          )}
          {criticalAlerts > 0 && (
            <Badge variant="orange">{criticalAlerts} Active Alerts</Badge>
          )}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total SKUs", value: WAREHOUSE_ITEMS.length },
          { label: "Critical Stock", value: criticalItems, highlight: criticalItems > 0 ? "critical" : undefined },
          { label: "Low Stock", value: lowItems, highlight: lowItems > 0 ? "low" : undefined },
          { label: "Healthy", value: WAREHOUSE_ITEMS.length - criticalItems - lowItems },
        ].map(({ label, value, highlight }) => (
          <div
            key={label}
            className={`rounded-xl border p-4 ${
              highlight === "critical"
                ? "border-[var(--stock-critical)] bg-[var(--stock-critical-bg)]"
                : highlight === "low"
                ? "border-[var(--stock-low)] bg-[var(--stock-low-bg)]"
                : "border-[var(--border-default)] bg-[var(--bg-surface)]"
            }`}
          >
            <p className="text-xs text-[var(--text-tertiary)] mb-1">{label}</p>
            <p
              className={`font-bold tabular-nums ${
                highlight === "critical"
                  ? "text-[var(--stock-critical)]"
                  : highlight === "low"
                  ? "text-[var(--stock-low)]"
                  : "text-[var(--text-primary)]"
              }`}
              style={{ fontSize: "var(--fs-2xl)" }}
            >
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Inventory table */}
      <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)]">
          <h2 className="font-semibold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-sm)" }}>
            Inventory Items
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="dense-table w-full">
            <thead>
              <tr className="border-b border-[var(--border-subtle)]">
                {["SKU", "Item", "Category", "Zone", "Stock Level", "Weight", "Last Updated"].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wide whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {sortedItems.map((item) => {
                const isCritical = item.quantityOnHand < item.minStockLevel;

                return (
                  <tr
                    key={item.id}
                    className={`hover:bg-[var(--bg-elevated)] transition-colors ${
                      isCritical ? "bg-[var(--stock-critical-bg)]/30" : ""
                    }`}
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-[var(--text-secondary)]">{item.sku}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {isCritical && (
                          <AlertTriangle className="size-3.5 text-[var(--stock-critical)] flex-shrink-0" aria-hidden="true" />
                        )}
                        {!isCritical && (
                          <Package className="size-3.5 text-[var(--text-tertiary)] flex-shrink-0" aria-hidden="true" />
                        )}
                        <span className="font-medium text-[var(--text-primary)]">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)] text-xs">{item.category}</td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-[var(--text-secondary)]">{item.warehouseZone}</span>
                    </td>
                    <td className="min-w-[180px] py-3!">
                      <StockBar
                        quantityOnHand={item.quantityOnHand}
                        maxStockLevel={item.maxStockLevel}
                        minStockLevel={item.minStockLevel}
                      />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-secondary)]">
                      {item.unitWeightKg > 0 ? formatWeight(item.unitWeightKg) : "-"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-tertiary)] whitespace-nowrap">
                      {formatDate(item.lastUpdated)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
