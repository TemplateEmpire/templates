/* DEMO_CONTENT
 * Services page for Tendholt — Service Business CRM.
 * Replace MOCK_SERVICES with live data from your API.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState } from "react";
import { Clock, Wrench, Eye, EyeOff, Globe, GlobeLock } from "lucide-react";
import { MOCK_SERVICES, type MockService } from "@/lib/tendholt-mock-data";

const CATEGORIES = ["All", ...Array.from(new Set(MOCK_SERVICES.map((s) => s.category)))];

export default function ServicesPage() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = MOCK_SERVICES.filter(
    (s) => activeCategory === "All" || s.category === activeCategory,
  );

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header>
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">Catalogue</p>
        <h1 className="text-2xl font-semibold tracking-tight">Services</h1>
        <p className="mt-1 text-sm text-(--text-secondary)">{MOCK_SERVICES.filter((s) => s.active).length} active services</p>
      </header>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              activeCategory === cat
                ? "bg-(--brand-accent) text-(--on-accent)"
                : "border border-tint/10 bg-(--bg-elevated) text-(--text-secondary) hover:border-tint/20"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Services list */}
      <ul className="space-y-3">
        {filtered.map((service: MockService) => (
          <li
            key={service.id}
            className={`flex flex-wrap items-center gap-4 rounded-xl border bg-(--bg-elevated) px-5 py-4 transition-colors ${service.active ? "border-tint/8 hover:border-tint/15" : "border-tint/5 opacity-60"}`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-(--brand-accent)/10">
              <Wrench aria-hidden="true" className="h-4 w-4 text-(--brand-accent-text)" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-(--text-primary)">{service.name}</p>
                <span className="rounded-full bg-(--bg-surface) px-2 py-0.5 text-[10px] text-(--text-tertiary)">{service.category}</span>
              </div>
              <p className="mt-0.5 text-xs text-(--text-tertiary)">{service.description}</p>
            </div>
            <div className="flex items-center gap-1 text-xs text-(--text-secondary)">
              <Clock aria-hidden="true" className="h-3.5 w-3.5 text-(--text-tertiary)" />
              {service.duration}m
            </div>
            <div className="min-w-[52px] text-right text-sm font-semibold text-(--text-primary)">
              £{service.price}
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`flex items-center gap-1 text-[10px] font-medium ${service.active ? "text-[var(--severity-success)]" : "text-(--text-tertiary)"}`}
                aria-label={service.active ? "Active" : "Hidden"}
              >
                {service.active ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                {service.active ? "Active" : "Hidden"}
              </span>
              <span
                className={`flex items-center gap-1 text-[10px] font-medium ${service.onlineBooking ? "text-(--brand-accent-text)" : "text-(--text-tertiary)"}`}
                aria-label={service.onlineBooking ? "Online booking on" : "Online booking off"}
              >
                {service.onlineBooking ? <Globe className="h-3.5 w-3.5" /> : <GlobeLock className="h-3.5 w-3.5" />}
                {service.onlineBooking ? "Online" : "In-person"}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
