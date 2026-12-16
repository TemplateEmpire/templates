"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";
import { VENDORS } from "@/lib/emissions-data";
import { cn, formatCO2 } from "@/lib/utils";
import { Search, ArrowUpDown } from "lucide-react";

const COUNTRY_FLAGS: Record<string, string> = {
  DE: "🇩🇪", CN: "🇨🇳", NL: "🇳🇱", BD: "🇧🇩", US: "🇺🇸", BR: "🇧🇷", GB: "🇬🇧",
};

function emissionTier(tco2e: number): { label: string; badgeClass: string } {
  if (tco2e > 5000) return { label: "High",   badgeClass: "bg-destructive/10 text-destructive border-destructive/20" };
  if (tco2e > 2000) return { label: "Medium", badgeClass: "bg-[color:var(--scope-3)]/10 text-[color:var(--scope-3)] border-[color:var(--scope-3)]/20" };
  return                     { label: "Low",    badgeClass: "bg-[color:var(--scope-1)]/10 text-[color:var(--scope-1)] border-[color:var(--scope-1)]/20" };
}

export default function SupplyChainPage() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"name" | "emissions">("emissions");

  const filtered = VENDORS
    .filter(
      (v) =>
        v.name.toLowerCase().includes(query.toLowerCase()) ||
        v.country.toLowerCase().includes(query.toLowerCase()) ||
        v.category.toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sortBy === "emissions"
        ? b.annualTco2e - a.annualTco2e
        : a.name.localeCompare(b.name),
    );

  const totalEmissions = VENDORS.reduce((sum, v) => sum + v.annualTco2e, 0);
  const selectedVendor = selected ? VENDORS.find((v) => v.id === selected) : null;

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Suppliers", value: VENDORS.length.toString(), unit: "tracked" },
          { label: "Scope 3 Emissions", value: formatCO2(totalEmissions, 0), unit: "annual" },
          { label: "High Risk", value: VENDORS.filter((v) => v.annualTco2e > 5000).length.toString(), unit: "suppliers > 5k tCO₂e" },
          { label: "Countries", value: new Set(VENDORS.map((v) => v.countryCode)).size.toString(), unit: "regions" },
        ].map((stat) => (
          <div key={stat.label} className="bg-card border border-border rounded-lg p-4">
            <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{stat.label}</p>
            <p className="mt-1 text-xl font-bold font-mono tabular-nums text-foreground">{stat.value}</p>
            <p className="text-[10px] text-muted-foreground">{stat.unit}</p>
          </div>
        ))}
      </div>

      {/* Search + sort */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            aria-label="Search suppliers"
            placeholder="Search suppliers…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-8 h-9 text-sm"
          />
        </div>
        <button
          onClick={() => setSortBy(sortBy === "emissions" ? "name" : "emissions")}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors rounded-lg border border-border px-3 py-2"
        >
          <ArrowUpDown className="h-3 w-3" />
          Sort: {sortBy === "emissions" ? "Highest emissions" : "Name A–Z"}
        </button>
      </div>

      {/* Vendor table (desktop) / cards (mobile) */}
      <div className="hidden md:block overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-card text-left text-xs text-muted-foreground">
              <th className="px-4 py-3 font-medium">Supplier</th>
              <th className="px-4 py-3 font-medium">Country</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium text-right">Annual tCO₂e</th>
              <th className="px-4 py-3 font-medium text-center">Tier</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((v) => {
              const tier = emissionTier(v.annualTco2e);
              const flag = COUNTRY_FLAGS[v.countryCode] ?? "🌍";
              const isSelected = selected === v.id;
              const toggle = () => setSelected(isSelected ? null : v.id);
              return (
                <tr
                  key={v.id}
                  tabIndex={0}
                  role="button"
                  aria-pressed={isSelected}
                  aria-label={`${v.name}, ${v.country}, ${v.category}`}
                  onClick={toggle}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } }}
                  className={cn(
                    "cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected ? "bg-[color:var(--scope-1)]/5" : "hover:bg-muted/30",
                  )}
                >
                  <td className="px-4 py-3 text-xs font-medium text-foreground">{flag} {v.name}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{v.country}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[10px] text-muted-foreground">{v.category}</span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-bold text-foreground tabular-nums">{formatCO2(v.annualTco2e, 0)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold border", tier.badgeClass)}>{tier.label}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-2">
        {filtered.map((v) => {
          const tier = emissionTier(v.annualTco2e);
          const flag = COUNTRY_FLAGS[v.countryCode] ?? "🌍";
          return (
            <button
              key={v.id}
              onClick={() => setSelected(selected === v.id ? null : v.id)}
              className={cn(
                "w-full text-left rounded-lg border bg-card p-4 transition-colors",
                selected === v.id ? "border-[color:var(--scope-1)]/30" : "border-border hover:border-border/80",
              )}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">{flag} {v.name}</p>
                  <p className="text-xs text-muted-foreground">{v.country} · {v.category}</p>
                </div>
                <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold border shrink-0", tier.badgeClass)}>{tier.label}</span>
              </div>
              <p className="mt-2 font-mono text-sm font-bold text-foreground tabular-nums">{formatCO2(v.annualTco2e, 0)}</p>
            </button>
          );
        })}
      </div>

      {/* Selected vendor detail */}
      {selectedVendor && (() => {
        const v = selectedVendor;
        const tier = emissionTier(v.annualTco2e);
        const flag = COUNTRY_FLAGS[v.countryCode] ?? "🌍";
        return (
          <div
            key={v.id}
            className="animate-fade-up rounded-lg border border-[color:var(--scope-1)]/30 bg-card p-5"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-base font-semibold text-foreground">{flag} {v.name}</p>
                <p className="text-sm text-muted-foreground">{v.country} · {v.category}</p>
              </div>
              <span className={cn("text-xs font-semibold px-2 py-1 rounded-full border shrink-0", tier.badgeClass)}>
                {tier.label} emitter
              </span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-lg bg-muted/50 px-3 py-2">
                <p className="text-[10px] text-muted-foreground">Annual Scope 3</p>
                <p className="font-mono text-sm font-bold text-foreground mt-0.5">{formatCO2(v.annualTco2e, 0)}</p>
              </div>
              <div className="rounded-lg bg-muted/50 px-3 py-2">
                <p className="text-[10px] text-muted-foreground">% of total Scope 3</p>
                <p className="font-mono text-sm font-bold text-foreground mt-0.5">{((v.annualTco2e / totalEmissions) * 100).toFixed(1)}%</p>
              </div>
              <div className="rounded-lg bg-muted/50 px-3 py-2">
                <p className="text-[10px] text-muted-foreground">Data quality</p>
                <p className="text-sm font-medium text-foreground mt-0.5">{v.annualTco2e > 3000 ? "Primary" : "Estimated"}</p>
              </div>
              <div className="rounded-lg bg-muted/50 px-3 py-2">
                <p className="text-[10px] text-muted-foreground">Last updated</p>
                <p className="text-sm font-medium text-foreground mt-0.5">Mar 2024</p>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Supplier Engagement Portal ────────────────────────────────── */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Supplier Data Requests</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Track Scope 3 primary data collection from your supply chain</p>
          </div>
          <button className="flex items-center gap-1.5 text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-lg hover:bg-primary/90 transition-colors">
            Send New Request
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="pb-3 font-medium">Supplier</th>
                <th className="pb-3 font-medium">Sent</th>
                <th className="pb-3 font-medium text-center">Response</th>
                <th className="pb-3 font-medium text-center">Data Quality</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { name: "Anvil Components", sent: "Mar 15", response: "complete", quality: "primary" },
                { name: "Pacific Steel Co", sent: "Mar 15", response: "partial", quality: "estimated" },
                { name: "LogiFreight Ltd", sent: "Mar 20", response: "pending", quality: "-" },
                { name: "GreenParts Corp", sent: "Mar 22", response: "complete", quality: "primary" },
                { name: "São Paulo Metals", sent: "Apr 1", response: "overdue", quality: "-" },
              ].map((s) => (
                <tr key={s.name} className="hover:bg-muted/30 transition-colors">
                  <td className="py-3 text-xs font-medium text-foreground">{s.name}</td>
                  <td className="py-3 text-xs text-muted-foreground">{s.sent}</td>
                  <td className="py-3 text-center">
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium",
                      s.response === "complete" ? "bg-[color:var(--scope-1)]/10 text-[color:var(--scope-1)]" :
                      s.response === "partial" ? "bg-[color:var(--scope-3)]/10 text-[color:var(--scope-3)]" :
                      s.response === "overdue" ? "bg-destructive/10 text-destructive" :
                      "bg-muted text-muted-foreground"
                    )}>
                      {s.response}
                    </span>
                  </td>
                  <td className="py-3 text-center text-xs text-muted-foreground">{s.quality}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
