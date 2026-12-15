"use client";

import { useState } from "react";
import { Wheat, Milk, Nut, Fish, Egg, Sprout, Flame } from "lucide-react";
import {
  MENU_ITEMS,
  type MenuItem,
  type MenuCategory,
  type Allergen,
  type Diet,
} from "@/lib/dashboard-data";

const CATEGORIES: MenuCategory[] = ["Starters", "Mains", "Desserts", "Drinks"];

const ALLERGEN_ICON: Record<Allergen, typeof Wheat> = {
  gluten: Wheat,
  dairy: Milk,
  nuts: Nut,
  shellfish: Fish,
  soy: Sprout,
  eggs: Egg,
  sesame: Flame,
  sulphites: Flame,
};

const DIET_LABEL: Record<Diet, string> = {
  V: "Vegetarian",
  VG: "Vegan",
  GF: "Gluten free",
  DF: "Dairy free",
};

/**
 * MenuBoard — category-grouped menu items with allergen badges and a 86'd
 * toggle. Developer wires the toggle to their menu API; the demo state is
 * managed locally so the UI behaviour is immediately demonstrable.
 */
export function MenuBoard() {
  const [items, setItems] = useState<MenuItem[]>(MENU_ITEMS);
  const grouped = CATEGORIES.map((cat) => ({
    category: cat,
    items: items.filter((i) => i.category === cat),
  }));

  function toggle86(id: string) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, is86d: !it.is86d } : it)));
  }

  return (
    <div className="space-y-6">
      {grouped.map((group) => (
        <section key={group.category} className="rounded-2xl border border-white/8 bg-(--bg-surface) p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-(--text-primary)">{group.category}</h2>
            <span className="text-xs text-(--text-tertiary)">
              {group.items.length} item{group.items.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            {group.items.map((item) => (
              <MenuItemCard key={item.id} item={item} onToggle86={() => toggle86(item.id)} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function MenuItemCard({
  item,
  onToggle86,
}: {
  item: MenuItem;
  onToggle86: () => void;
}) {
  return (
    <article
      className={`relative rounded-xl border p-4 transition-all ${
        item.is86d
          ? "border-[var(--severity-error)]/30 bg-(--bg-elevated)/50 opacity-65"
          : "border-white/8 bg-(--bg-elevated)"
      }`}
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`font-medium text-sm ${
              item.is86d ? "text-(--text-tertiary) line-through" : "text-(--text-primary)"
            }`}
          >
            {item.name}
          </p>
          <p className="mt-0.5 text-xs text-(--text-tertiary)">{item.description}</p>
        </div>
        <span className="shrink-0 text-sm font-semibold text-(--text-primary)">{item.price}</span>
      </div>

      {/* Modifiers */}
      {item.modifiers.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {item.modifiers.map((m) => (
            <span
              key={m}
              className="rounded-full border border-white/10 bg-(--bg-deep) px-2 py-0.5 text-[10px] text-(--text-secondary)"
            >
              {m}
            </span>
          ))}
        </div>
      )}

      {/* Allergens + diet */}
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        {item.diet.map((d) => (
          <span
            key={d}
            title={DIET_LABEL[d]}
            aria-label={DIET_LABEL[d]}
            className="rounded-full border px-1.5 py-0.5 text-[10px] font-semibold"
            style={{
              color: "var(--brand-accent-text)",
              background: "color-mix(in oklch, var(--brand-accent) 8%, transparent)",
              borderColor: "color-mix(in oklch, var(--brand-accent) 25%, transparent)",
            }}
          >
            {d}
          </span>
        ))}
        {item.allergens.map((a) => {
          const Icon = ALLERGEN_ICON[a];
          return (
            <span
              key={a}
              title={`Contains ${a}`}
              aria-label={`Contains ${a}`}
              className="inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold"
              style={{
                color: "var(--severity-warning)",
                background: "color-mix(in srgb, var(--severity-warning) 10%, transparent)",
                borderColor: "color-mix(in srgb, var(--severity-warning) 25%, transparent)",
              }}
            >
              <Icon className="h-2.5 w-2.5" aria-hidden="true" />
              {a}
            </span>
          );
        })}
      </div>

      {/* 86'd toggle */}
      <div className="flex items-center justify-between border-t border-white/6 pt-3">
        <span className="text-[10px] uppercase tracking-wider text-(--text-tertiary)">
          {item.is86d ? "86'd: out of stock" : "Available"}
        </span>
        <button
          type="button"
          onClick={onToggle86}
          role="switch"
          aria-checked={item.is86d}
          aria-label={`${item.is86d ? "Reinstate" : "86"} ${item.name}`}
          className="relative h-6 w-11 shrink-0 rounded-full border transition-colors"
          style={{
            background: item.is86d
              ? "color-mix(in srgb, var(--severity-error) 20%, transparent)"
              : "color-mix(in oklch, var(--brand-accent) 18%, transparent)",
            borderColor: item.is86d
              ? "color-mix(in srgb, var(--severity-error) 35%, transparent)"
              : "color-mix(in oklch, var(--brand-accent) 35%, transparent)",
          }}
        >
          <span
            className="absolute top-0.5 h-4 w-4 rounded-full transition-transform"
            style={{
              background: item.is86d ? "var(--severity-error)" : "var(--brand-accent)",
              transform: item.is86d ? "translateX(22px)" : "translateX(2px)",
            }}
          />
        </button>
      </div>
    </article>
  );
}
