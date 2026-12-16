"use client";

/* DEMO_CONTENT — This page ships an illustrative emission-factors catalogue with
   numeric kgCO2e values attributed to named sources (DEFRA, EPA, IPCC, etc.).
   These specific factor values are ILLUSTRATIVE ONLY and must not be relied on
   for real carbon accounting. Replace the FACTORS array with your organisation's
   verified factor set before using in production. */

import { useState } from "react";
import { Search, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { DemoNotice } from "@/components/ui/demo-notice";

type Source = "DEFRA" | "EPA" | "IPCC" | "EXIOBASE" | "ecoinvent";
type Scope = "1" | "2" | "3";

interface EmissionFactor {
  id: string;
  activity: string;
  factor: number;
  unit: string;
  source: Source;
  scope: Scope;
  region: string;
  year: number;
  confidence: "high" | "medium" | "low";
}

// CUSTOMISE: These are example emission factors for demonstration only.
// Verify all values against current published sources before use in production.
const FACTORS: EmissionFactor[] = [
  { id: "EF-001", activity: "Natural gas combustion", factor: 2.02, unit: "kgCO₂e/therm", source: "DEFRA", scope: "1", region: "UK", year: 2025, confidence: "high" },
  { id: "EF-002", activity: "Diesel fuel: road transport", factor: 2.68, unit: "kgCO₂e/litre", source: "DEFRA", scope: "1", region: "UK", year: 2025, confidence: "high" },
  { id: "EF-003", activity: "Grid electricity: United Kingdom", factor: 0.207, unit: "kgCO₂e/kWh", source: "DEFRA", scope: "2", region: "UK", year: 2025, confidence: "high" },
  { id: "EF-004", activity: "Grid electricity: United States (avg)", factor: 0.386, unit: "kgCO₂e/kWh", source: "EPA", scope: "2", region: "US", year: 2024, confidence: "high" },
  { id: "EF-005", activity: "Grid electricity: Germany", factor: 0.338, unit: "kgCO₂e/kWh", source: "DEFRA", scope: "2", region: "DE", year: 2025, confidence: "high" },
  { id: "EF-006", activity: "Short-haul flight (economy)", factor: 0.156, unit: "kgCO₂e/pax-km", source: "DEFRA", scope: "3", region: "Global", year: 2025, confidence: "medium" },
  { id: "EF-007", activity: "Long-haul flight (economy)", factor: 0.102, unit: "kgCO₂e/pax-km", source: "DEFRA", scope: "3", region: "Global", year: 2025, confidence: "medium" },
  { id: "EF-008", activity: "Manufacturing: chemicals", factor: 0.82, unit: "kgCO₂e/USD spend", source: "EXIOBASE", scope: "3", region: "Global", year: 2023, confidence: "medium" },
  { id: "EF-009", activity: "Manufacturing: electronics", factor: 0.41, unit: "kgCO₂e/USD spend", source: "EXIOBASE", scope: "3", region: "Global", year: 2023, confidence: "medium" },
  { id: "EF-010", activity: "Waste: landfill (mixed municipal)", factor: 467, unit: "kgCO₂e/tonne", source: "IPCC", scope: "3", region: "Global", year: 2024, confidence: "medium" },
  { id: "EF-011", activity: "Water supply", factor: 0.344, unit: "kgCO₂e/m³", source: "DEFRA", scope: "3", region: "UK", year: 2025, confidence: "high" },
  { id: "EF-012", activity: "Refrigerant: R-410A leakage", factor: 2088, unit: "kgCO₂e/kg", source: "IPCC", scope: "1", region: "Global", year: 2024, confidence: "high" },
  { id: "EF-013", activity: "Road freight: HGV", factor: 0.089, unit: "kgCO₂e/tonne-km", source: "DEFRA", scope: "3", region: "UK", year: 2025, confidence: "high" },
  { id: "EF-014", activity: "Sea freight: container ship", factor: 0.016, unit: "kgCO₂e/tonne-km", source: "DEFRA", scope: "3", region: "Global", year: 2025, confidence: "medium" },
  { id: "EF-015", activity: "Paper products", factor: 0.94, unit: "kgCO₂e/kg", source: "ecoinvent", scope: "3", region: "EU", year: 2023, confidence: "low" },
];

const SOURCE_COLORS: Record<Source, string> = {
  DEFRA: "bg-[color:var(--scope-1)]/10 text-[color:var(--scope-1)]",
  EPA: "bg-[color:var(--scope-2)]/10 text-[color:var(--scope-2)]",
  IPCC: "bg-[color:var(--scope-3)]/10 text-[color:var(--scope-3)]",
  EXIOBASE: "bg-[color:var(--energy-manufacturing)]/10 text-[color:var(--energy-manufacturing)]",
  ecoinvent: "bg-[color:var(--energy-diesel)]/10 text-[color:var(--energy-diesel)]",
};

const SCOPE_COLORS: Record<Scope, string> = {
  "1": "bg-[color:var(--scope-1)]/10 text-[color:var(--scope-1)]",
  "2": "bg-[color:var(--scope-2)]/10 text-[color:var(--scope-2)]",
  "3": "bg-[color:var(--scope-3)]/10 text-[color:var(--scope-3)]",
};

const CONFIDENCE_DOT: Record<string, string> = {
  high: "bg-[color:var(--scope-1)]",
  medium: "bg-[color:var(--scope-3)]",
  low: "bg-destructive",
};

type SourceFilter = "ALL" | Source;
type ScopeFilter = "ALL" | Scope;

export default function EmissionFactorsPage() {
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("ALL");
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>("ALL");

  const filtered = FACTORS.filter((f) => {
    if (sourceFilter !== "ALL" && f.source !== sourceFilter) return false;
    if (scopeFilter !== "ALL" && f.scope !== scopeFilter) return false;
    if (search && !f.activity.toLowerCase().includes(search.toLowerCase()) && !f.id.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* CUSTOMISE: DELETE this <DemoNotice> once your verified factor library is loaded. */}
      <DemoNotice>
        <strong>Illustrative factors only. Do not use for real carbon reporting.</strong>
        {" "}The kgCO₂e values below are demonstration data. Replace with your
        organisation&apos;s verified factor set (DEFRA, EPA, IPCC, with
        correct versions and units) before any real accounting use.
      </DemoNotice>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30 focus-within:ring-offset-0 transition-colors">
            <Search className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <input aria-label="Search emission factors" type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search factors..." className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none w-40" />
          </div>
          <div className="flex gap-1">
            {(["ALL", "1", "2", "3"] as const).map((s) => (
              <button key={s} onClick={() => setScopeFilter(s)} className={cn("inline-flex items-center rounded-md px-2.5 py-1.5 text-xs min-h-[24px] font-medium transition-colors", scopeFilter === s ? (s === "ALL" ? "bg-foreground/10 text-foreground" : SCOPE_COLORS[s as Scope]) : "text-muted-foreground hover:text-foreground")}>
                {s === "ALL" ? "All Scopes" : `Scope ${s}`}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-1 flex-wrap">
          {(["ALL", "DEFRA", "EPA", "IPCC", "EXIOBASE", "ecoinvent"] as const).map((s) => (
            <button key={s} onClick={() => setSourceFilter(s)} className={cn("inline-flex items-center rounded-md px-2.5 py-1.5 text-xs min-h-[24px] font-medium transition-colors", sourceFilter === s ? (s === "ALL" ? "bg-foreground/10 text-foreground" : SOURCE_COLORS[s as Source]) : "text-muted-foreground hover:text-foreground")}>
              {s === "ALL" ? "All Sources" : s}
            </button>
          ))}
        </div>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
        <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
        <div className="text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{FACTORS.length} factors</span> from {5} databases. Factors are auto-assigned during data import based on activity type, region, and reporting year.
        </div>
      </div>

      {/* Table */}
      <div className="hidden md:block overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-card text-left text-xs text-muted-foreground">
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Activity</th>
              <th className="px-4 py-3 font-medium text-right">Factor</th>
              <th className="px-4 py-3 font-medium">Unit</th>
              <th className="px-4 py-3 font-medium text-center">Scope</th>
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">Region</th>
              <th className="px-4 py-3 font-medium text-center">Confidence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((f) => (
              <tr key={f.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground">{f.id}</td>
                <td className="px-4 py-3 text-xs text-foreground max-w-[250px]">{f.activity}</td>
                <td className="px-4 py-3 text-right font-mono text-xs font-bold text-foreground tabular-nums">{f.factor}</td>
                <td className="px-4 py-3 font-mono text-[10px] text-muted-foreground">{f.unit}</td>
                <td className="px-4 py-3 text-center">
                  <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-bold", SCOPE_COLORS[f.scope])}>S{f.scope}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-medium", SOURCE_COLORS[f.source])}>{f.source}</span>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{f.region}</td>
                <td className="px-4 py-3 text-center">
                  <span className="flex items-center justify-center gap-1">
                    <span className={cn("h-1.5 w-1.5 rounded-full", CONFIDENCE_DOT[f.confidence])} />
                    <span className="text-[10px] text-muted-foreground capitalize">{f.confidence}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-2">
        {filtered.map((f) => (
          <div key={f.id} className="rounded-lg border border-border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-bold", SCOPE_COLORS[f.scope])}>Scope {f.scope}</span>
              <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-medium", SOURCE_COLORS[f.source])}>{f.source} {f.year}</span>
            </div>
            <p className="text-xs text-foreground">{f.activity}</p>
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-bold text-foreground">{f.factor} <span className="text-[10px] font-normal text-muted-foreground">{f.unit}</span></span>
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <span className={cn("h-1.5 w-1.5 rounded-full", CONFIDENCE_DOT[f.confidence])} />
                {f.confidence}
              </span>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">No emission factors match your filters.</div>
      )}
    </div>
  );
}
