/* DEMO_CONTENT
 * Inventory dashboard — stock items with par-level alerts plus a waste log.
 * Replace with your real inventory data sources.
 */
import type { Metadata } from "next";
import { Plus, AlertTriangle } from "lucide-react";
import { INVENTORY, WASTE_LOG } from "@/lib/dashboard-data";

export const metadata: Metadata = {
  title: "Inventory"
};

const REASON_HUE: Record<string, "warning" | "error" | "info"> = {
  Spoilage: "error",
  Spillage: "warning",
  "Mis-prep": "warning",
  "Customer return": "info",
  "Over-order": "info",
};

export default function InventoryPage() {
  const totalWasteCost = WASTE_LOG.reduce((sum, w) => {
    const num = Number(w.cost.replace(/[^0-9.]/g, ""));
    return sum + (Number.isFinite(num) ? num : 0);
  }, 0);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)"><span aria-hidden="true" className="inline-block h-px w-6 bg-(--brand-accent)" />
          Operations · Inventory
        </p>
        <h1 className="font-display tracking-tight" style={{ fontSize: "clamp(1.85rem, 1.5vw + 1rem, 2.4rem)", fontWeight: 400, lineHeight: "1.1" }}>Stock & waste</h1>
        <p className="max-w-2xl mt-1 font-display italic text-(--text-secondary) leading-relaxed" style={{ fontSize: "1rem" }}>
          Live stock against par with a waste log to drive your COGS analysis.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        {/* Stock list */}
        <section className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-base font-semibold text-(--text-primary)">Stock items</h2>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-(--brand-accent) px-3 py-1.5 text-xs font-semibold text-(--color-primary-foreground) hover:bg-(--brand-accent-hover)"
            >
              <Plus className="h-3.5 w-3.5" />
              Add item
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/8 text-left text-[10px] uppercase tracking-wider text-(--text-tertiary)">
                  <th scope="col" className="pb-3 pr-3">Item</th>
                  <th scope="col" className="pb-3 pr-3">On hand</th>
                  <th scope="col" className="pb-3 pr-3">Par</th>
                  <th scope="col" className="pb-3">Supplier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {INVENTORY.map((item) => {
                  const lowStock = item.quantity < item.parLevel;
                  return (
                    <tr key={item.id}>
                      <td className="py-3 pr-3">
                        <p className="text-sm font-medium text-(--text-primary)">{item.name}</p>
                        <p className="text-[11px] text-(--text-tertiary)">{item.category}</p>
                      </td>
                      <td className="py-3 pr-3">
                        <p className={`text-sm font-mono font-semibold ${lowStock ? "text-[var(--severity-error)]" : "text-(--text-primary)"}`}>
                          {item.quantity} <span className="text-[11px] font-normal text-(--text-tertiary)">{item.unit}</span>
                        </p>
                        {lowStock && (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-[var(--severity-error)]/25 bg-[var(--severity-error)]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--severity-error)]">
                            <AlertTriangle className="h-2.5 w-2.5" aria-hidden="true" />
                            Below par
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-3 font-mono text-xs text-(--text-secondary)">
                        {item.parLevel} {item.unit}
                      </td>
                      <td className="py-3 text-xs text-(--text-tertiary)">{item.supplier}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Waste log */}
        <aside className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-(--text-primary)">Waste log</h2>
            <span className="text-xs font-semibold text-[var(--severity-error)]">£{totalWasteCost.toFixed(2)} this week</span>
          </div>
          <ul className="divide-y divide-white/6">
            {WASTE_LOG.map((w) => {
              const sev = REASON_HUE[w.reason] ?? "warning";
              return (
                <li key={w.id} className="py-3">
                  <div className="mb-1 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-(--text-primary)">{w.item}</p>
                      <p className="text-[11px] text-(--text-tertiary)">{w.date} · {w.quantity}</p>
                    </div>
                    <p className="shrink-0 text-sm font-mono font-semibold text-[var(--severity-error)]">{w.cost}</p>
                  </div>
                  <span
                    className="inline-block rounded-full border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                    style={{
                      color: `var(--severity-${sev})`,
                      background: `color-mix(in srgb, var(--severity-${sev}) 10%, transparent)`,
                      borderColor: `color-mix(in srgb, var(--severity-${sev}) 25%, transparent)`,
                    }}
                  >
                    {w.reason}
                  </span>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}
