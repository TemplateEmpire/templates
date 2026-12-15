/* DEMO_CONTENT
 * Orders dashboard — kitchen display kanban with countdown cues.
 * Replace with your real ticket data sources.
 */
import type { Metadata } from "next";
import { KitchenDisplayBoard } from "@/components/dashboard/KitchenDisplayBoard";

export const metadata: Metadata = {
  title: "Orders"
};

export default function OrdersPage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)"><span aria-hidden="true" className="inline-block h-px w-6 bg-(--brand-accent)" />
          Service · Orders
        </p>
        <h1 className="font-display tracking-tight" style={{ fontSize: "clamp(1.85rem, 1.5vw + 1rem, 2.4rem)", fontWeight: 400, lineHeight: "1.1" }}>Kitchen display</h1>
        <p className="max-w-2xl mt-1 font-display italic text-(--text-secondary) leading-relaxed" style={{ fontSize: "1rem" }}>
          Tickets routed by station. Colour cue at six and twelve minutes, bump cards as they leave
          the pass, recall if a course needs to go back to the line.
        </p>
      </header>

      <KitchenDisplayBoard />
    </div>
  );
}
