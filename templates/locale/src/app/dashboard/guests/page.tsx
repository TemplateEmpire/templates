/* DEMO_CONTENT
 * Guest directory page with search across name + email + nationality.
 */
"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { GuestDirectoryRow } from "@/components/dashboard/GuestDirectoryRow";
import { GUESTS, findProperty } from "@/lib/locale-mock-data";

export default function GuestsPage() {
  const [query, setQuery] = useState("");
  const trimmed = query.trim().toLowerCase();

  const visibleGuests = useMemo(() => {
    if (!trimmed) return GUESTS;
    return GUESTS.filter((g) => {
      const fullName = `${g.firstName} ${g.lastName}`.toLowerCase();
      return (
        fullName.includes(trimmed) ||
        g.email.toLowerCase().includes(trimmed) ||
        g.countryName.toLowerCase().includes(trimmed) ||
        g.countryCode.toLowerCase().includes(trimmed)
      );
    });
  }, [trimmed]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      {/* Header */}
      <header>
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
          Operations
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] md:text-3xl">
          Guests
        </h1>
        <p className="mt-1 text-sm text-[var(--text-tertiary)]">
          {GUESTS.length} guests · {GUESTS.filter((g) => g.threadId).length} active threads
        </p>
      </header>

      {/* Search */}
      <div className="relative">
        <label htmlFor="guest-search" className="sr-only">
          Search guests
        </label>
        <Search
          className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]"
          aria-hidden="true"
        />
        <input
          id="guest-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, email, or country…"
          className="w-full rounded-xl border border-white/10 bg-[var(--bg-elevated)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
        />
      </div>

      {/* Column headers */}
      <div
        className="hidden grid-cols-[auto_1.6fr_1fr_1fr_auto] gap-4 px-4 sm:grid"
        aria-hidden="true"
      >
        <span className="w-10" />
        <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
          Guest
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
          Stays · Rating
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
          Last stay
        </span>
        <span className="w-11" />
      </div>

      {/* List */}
      {visibleGuests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[var(--bg-surface)] p-12 text-center">
          <p className="text-sm text-[var(--text-tertiary)]">No guests match this search.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {visibleGuests.map((guest) => (
            <GuestDirectoryRow
              key={guest.id}
              guest={guest}
              lastStayPropertyName={findProperty(guest.lastStayPropertyId ?? "")?.name}
            />
          ))}
        </div>
      )}
    </div>
  );
}
