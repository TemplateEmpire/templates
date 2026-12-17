import type { Metadata } from "next";
import Link from "next/link";
import { Search, MapPin, Bed, Bath, Ruler, SlidersHorizontal } from "lucide-react";
import SiteShell from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { PropertyArt } from "@/components/ui/property-art";
import MapPlaceholder from "@/components/dashboard/map-placeholder";
import { PROPERTIES } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Property Search",
  description: "Search and filter properties with map view.",
  alternates: { canonical: "/properties/search/" },
};

export default function PropertySearchPage() {
  const active = PROPERTIES.filter((p) => p.status === "active");

  return (
    <SiteShell>
      <div>
        {/* Search header */}
        <section className="px-4 pt-8 pb-6">
          <div className="mx-auto max-w-6xl">
            <h1
              className="font-display text-(length:--step-3) font-bold tracking-tight mb-4"
              style={{ color: "var(--text-primary)" }}
            >
              Find Your Next Property
            </h1>

            {/* Filter bar */}
            <div
              className="flex flex-wrap items-center gap-3 rounded-2xl border p-3"
              style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
            >
              <div className="flex items-center gap-2 flex-1 min-w-[200px] px-2">
                <Search size={16} style={{ color: "var(--text-tertiary)" }} aria-hidden="true" />
                <input
                  type="text"
                  placeholder="City, neighbourhood, or address..."
                  className="flex-1 bg-transparent text-sm outline-none"
                  style={{ color: "var(--text-primary)" }}
                  aria-label="Search location"
                />
              </div>
              <select
                aria-label="Property type"
                className="rounded-xl border px-3 py-2 text-xs"
                style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
                defaultValue=""
              >
                <option value="">Any type</option>
                <option value="house">House</option>
                <option value="condo">Condo</option>
                <option value="apartment">Apartment</option>
                <option value="townhouse">Townhouse</option>
                <option value="commercial">Commercial</option>
              </select>
              <select
                aria-label="Maximum price"
                className="rounded-xl border px-3 py-2 text-xs"
                style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
                defaultValue=""
              >
                <option value="">Any price</option>
                <option value="500k">Under $500K</option>
                <option value="1m">Under $1M</option>
                <option value="2m">Under $2M</option>
                <option value="3m">Under $3M</option>
                <option value="5m">Under $5M</option>
              </select>
              <select
                aria-label="Minimum bedrooms"
                className="rounded-xl border px-3 py-2 text-xs"
                style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
                defaultValue=""
              >
                <option value="">Beds</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
              </select>
              <Button size="sm">
                <SlidersHorizontal size={14} aria-hidden="true" />
                Search
              </Button>
            </div>

            <p className="mt-3 text-xs" style={{ color: "var(--text-tertiary)" }}>
              {active.length} active listings in San Francisco
            </p>
          </div>
        </section>

        {/* Split view: list + map */}
        <section className="px-4 pb-16">
          <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: results */}
            <div className="space-y-4">
              {PROPERTIES.filter((p) => p.status === "active").map((p) => (
                <Link
                  key={p.id}
                  href="/properties/detail/"
                  className="group flex gap-4 rounded-2xl border p-4 transition-colors"
                  style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
                >
                  <div className="h-24 w-28 shrink-0 overflow-hidden rounded-xl">
                    <PropertyArt variant={p.art} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold group-hover:underline underline-offset-4 truncate" style={{ color: "var(--text-primary)" }}>
                      {p.title}
                    </p>
                    <p className="text-xs flex items-center gap-1 mb-2" style={{ color: "var(--text-tertiary)" }}>
                      <MapPin size={11} /> {p.address}, {p.city}
                    </p>
                    <p className="font-display text-lg font-bold mb-2" style={{ color: "var(--brand-accent-text)" }}>
                      {formatCurrency(p.price)}
                    </p>
                    <div className="flex gap-3 text-xs" style={{ color: "var(--text-secondary)" }}>
                      <span className="flex items-center gap-1"><Bed size={11} /> {p.bedrooms} bd</span>
                      <span className="flex items-center gap-1"><Bath size={11} /> {p.bathrooms} ba</span>
                      <span className="flex items-center gap-1"><Ruler size={11} /> {p.sqft.toLocaleString("en-US")} sqft</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Right: map */}
            <div className="sticky top-24 h-[600px]">
              <MapPlaceholder />
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
