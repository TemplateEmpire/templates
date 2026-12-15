/* DEMO_CONTENT
 * Menu dashboard — items grouped by category with allergen badges and
 * a 86'd toggle that propagates to the kitchen display and guest menu.
 */
import type { Metadata } from "next";
import { MenuBoard } from "@/components/dashboard/MenuBoard";

export const metadata: Metadata = {
  title: "Menu"
};

export default function MenuPage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)"><span aria-hidden="true" className="inline-block h-px w-6 bg-(--brand-accent)" />
          Service · Menu
        </p>
        <h1 className="font-display tracking-tight" style={{ fontSize: "clamp(1.85rem, 1.5vw + 1rem, 2.4rem)", fontWeight: 400, lineHeight: "1.1" }}>Tonight&apos;s menu</h1>
        <p className="max-w-2xl mt-1 font-display italic text-(--text-secondary) leading-relaxed" style={{ fontSize: "1rem" }}>
          Toggle items as they 86: the change flows to the kitchen display and the public menu in
          real time. Allergen tags surface on every ticket.
        </p>
      </header>

      <MenuBoard />
    </div>
  );
}
