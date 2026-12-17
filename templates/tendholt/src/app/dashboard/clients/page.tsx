/* DEMO_CONTENT
 * Clients page for Tendholt — Service Business CRM.
 * Replace MOCK_CLIENTS with live client data from your API.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState } from "react";
import { Search, Users } from "lucide-react";
import { MOCK_CLIENTS, type LoyaltyTier } from "@/lib/tendholt-mock-data";

const TIER_CONFIG: Record<LoyaltyTier, { label: string; style: string }> = {
  Gold: { label: "Gold", style: "bg-amber-500/15 text-(--badge-gold) border-amber-500/20" },
  Silver: { label: "Silver", style: "bg-zinc-400/15 text-(--badge-silver) border-zinc-400/20" },
  Bronze: { label: "Bronze", style: "bg-amber-800/20 text-(--badge-bronze) border-amber-800/20" },
  None: { label: "New", style: "bg-tint/5 text-(--text-tertiary) border-tint/10" },
};

export default function ClientsPage() {
  const [search, setSearch] = useState("");

  const filtered = MOCK_CLIENTS.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">CRM</p>
          <h1 className="text-2xl font-semibold tracking-tight">Clients</h1>
          <p className="mt-1 text-sm text-(--text-secondary)">{MOCK_CLIENTS.length} clients</p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search aria-hidden="true" className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
          <input
            type="search"
            aria-label="Search clients"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary)"
          />
        </div>
      </header>

      {/* Client grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-tint/8 bg-(--bg-elevated) py-16 text-center">
          <Users aria-hidden="true" className="mb-3 h-10 w-10 text-(--text-tertiary)" />
          <p className="text-base font-medium text-(--text-primary)">No clients found</p>
          <p className="mt-1 text-sm text-(--text-tertiary)">Try a different search term.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((client) => {
            const tier = TIER_CONFIG[client.loyaltyTier];
            return (
              <li
                key={client.id}
                className="flex flex-col rounded-2xl border border-tint/8 bg-(--bg-elevated) p-5 transition-colors hover:border-tint/15"
              >
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-(--brand-accent)/10 text-sm font-bold text-(--brand-accent-text)">
                    {client.initials}
                  </div>
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${tier.style}`}>
                    {tier.label}
                  </span>
                </div>
                <h2 className="text-sm font-semibold text-(--text-primary)">{client.name}</h2>
                <p className="mt-0.5 text-xs text-(--text-tertiary)">{client.email}</p>
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-tint/5 pt-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-(--text-tertiary)">Visits</p>
                    <p className="mt-0.5 text-sm font-semibold text-(--text-primary)">{client.visits}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-(--text-tertiary)">Spent</p>
                    <p className="mt-0.5 text-sm font-semibold text-(--text-primary)">£{client.lifetimeSpend.toLocaleString("en-US")}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[10px] uppercase tracking-wider text-(--text-tertiary)">Last service</p>
                    <p className="mt-0.5 truncate text-xs text-(--text-secondary)">{client.lastService}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
