/* DEMO_CONTENT
 * Property portfolio grid with sort + status filter.
 */
"use client";

import { useMemo, useState } from "react";
import { Plus, ArrowUpDown } from "lucide-react";
import { PropertyCard } from "@/components/dashboard/PropertyCard";
import { PROPERTIES, type PropertyStatus } from "@/lib/locale-mock-data";

type SortKey = "occupancy" | "rate" | "name";
type StatusFilter = "All" | PropertyStatus;

const STATUS_FILTERS: StatusFilter[] = ["All", "Active", "Paused", "Maintenance"];

export default function PropertiesPage() {
  const [sort, setSort] = useState<SortKey>("occupancy");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  const visibleProperties = useMemo(() => {
    const filtered = statusFilter === "All"
      ? PROPERTIES
      : PROPERTIES.filter((p) => p.status === statusFilter);
    const sorted = [...filtered];
    if (sort === "occupancy") sorted.sort((a, b) => b.occupancyPct - a.occupancyPct);
    else if (sort === "rate") sorted.sort((a, b) => b.nightlyRate - a.nightlyRate);
    else sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [sort, statusFilter]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
            Operations
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] md:text-3xl">
            Properties
          </h1>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">
            {PROPERTIES.length} total · {PROPERTIES.filter((p) => p.status === "Active").length} active
          </p>
        </div>
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--brand-accent)] px-4 py-2.5 text-sm font-semibold text-brand-accent-foreground transition-colors hover:bg-[var(--brand-accent-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add property
        </button>
      </header>

      {/* Filter + sort row */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-[var(--bg-surface)] p-3">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              aria-pressed={statusFilter === s}
              className={`min-h-9 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === s
                  ? "bg-[var(--brand-accent)]/15 text-[var(--brand-accent-text)] border border-[var(--brand-accent)]/30"
                  : "border border-white/8 text-[var(--text-secondary)] hover:border-white/15"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
          Sort by
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-lg border border-white/10 bg-[var(--bg-elevated)] px-2 py-1.5 text-xs text-[var(--text-primary)]"
          >
            <option value="occupancy">Occupancy</option>
            <option value="rate">Nightly rate</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>

      {/* Grid */}
      {visibleProperties.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[var(--bg-surface)] p-12 text-center">
          <p className="text-sm text-[var(--text-tertiary)]">No properties match this filter.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProperties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
}
