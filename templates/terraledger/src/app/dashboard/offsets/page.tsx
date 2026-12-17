"use client";

/* DEMO_CONTENT — Carbon credit portfolio contains illustrative project data.
   Replace the CREDITS array with your organisation's real offset holdings
   before publishing.
   Registry names are fictional placeholders ("Demo Registry A/B/C"). Do NOT
   use real certification body or registry names without confirming your
   platform's actual certification status — FTC Green Guides §260.16, UK CMA
   Green Claims Code §4, and EU Empowering Consumers Directive 2024/825 apply
   to verification claims. */

import { useState } from "react";
import { MapPin, Calendar, Shield, Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import { DemoNotice } from "@/components/ui/demo-notice";

type OffsetStatus = "verified" | "pending" | "retired";
type ProjectType = "reforestation" | "renewable" | "methane-capture" | "dac" | "cookstoves";

interface CarbonCredit {
  id: string;
  project: string;
  type: ProjectType;
  location: string;
  vintage: number;
  tonnes: number;
  status: OffsetStatus;
  registry: string;
  coBenefits: string[];
  pricePerTonne: number;
}

const CREDITS: CarbonCredit[] = [
  { id: "DRA-2847", project: "Amazon Rainforest Conservation", type: "reforestation", location: "Brazil", vintage: 2024, tonnes: 500, status: "verified", registry: "Demo Registry A", coBenefits: ["Biodiversity", "Community"], pricePerTonne: 18 },
  { id: "DRB-1102", project: "Gujarat Wind Farm", type: "renewable", location: "India", vintage: 2024, tonnes: 1200, status: "verified", registry: "Demo Registry B", coBenefits: ["Clean energy", "Jobs"], pricePerTonne: 12 },
  { id: "DRA-3921", project: "Indonesian Peatland Restoration", type: "reforestation", location: "Indonesia", vintage: 2024, tonnes: 800, status: "pending", registry: "Demo Registry A", coBenefits: ["Biodiversity", "Water"], pricePerTonne: 22 },
  { id: "DRC-0445", project: "Texas Landfill Methane Capture", type: "methane-capture", location: "United States", vintage: 2024, tonnes: 2000, status: "retired", registry: "Demo Registry C", coBenefits: ["Air quality"], pricePerTonne: 8 },
  { id: "DRA-4102", project: "Kenya Clean Cookstoves", type: "cookstoves", location: "Kenya", vintage: 2024, tonnes: 350, status: "verified", registry: "Demo Registry A", coBenefits: ["Health", "Gender equality"], pricePerTonne: 14 },
  { id: "DRB-0023", project: "Carbon Removal Ventures: Nordic Operations", type: "dac", location: "Iceland", vintage: 2024, tonnes: 50, status: "pending", registry: "Demo Registry B", coBenefits: ["Permanent removal"], pricePerTonne: 680 },
];

const TYPE_LABEL: Record<ProjectType, string> = {
  reforestation: "Reforestation",
  renewable: "Renewable Energy",
  "methane-capture": "Methane Capture",
  dac: "Direct Air Capture",
  cookstoves: "Clean Cookstoves",
};

const TYPE_COLOR: Record<ProjectType, string> = {
  reforestation: "bg-[color:var(--scope-1)]/10 text-[color:var(--scope-1)]",
  renewable: "bg-[color:var(--scope-2)]/10 text-[color:var(--scope-2)]",
  "methane-capture": "bg-[color:var(--scope-3)]/10 text-[color:var(--scope-3)]",
  dac: "bg-[color:var(--energy-manufacturing)]/10 text-[color:var(--energy-manufacturing)]",
  cookstoves: "bg-[color:var(--energy-diesel)]/10 text-[color:var(--energy-diesel)]",
};

const STATUS_BADGE: Record<OffsetStatus, { label: string; cls: string }> = {
  verified: { label: "Verified", cls: "bg-[color:var(--scope-1)]/10 text-[color:var(--scope-1)] border border-[color:var(--scope-1)]/20" },
  pending: { label: "Pending", cls: "bg-[color:var(--scope-3)]/10 text-[color:var(--scope-3)] border border-[color:var(--scope-3)]/20" },
  retired: { label: "Retired", cls: "bg-muted text-muted-foreground border border-border" },
};

export default function OffsetsPage() {
  const [statusFilter, setStatusFilter] = useState<"ALL" | OffsetStatus>("ALL");

  const filtered = CREDITS.filter((c) => statusFilter === "ALL" || c.status === statusFilter);

  const totalTonnes = CREDITS.reduce((sum, c) => sum + c.tonnes, 0);
  const verifiedTonnes = CREDITS.filter((c) => c.status === "verified").reduce((sum, c) => sum + c.tonnes, 0);
  const retiredTonnes = CREDITS.filter((c) => c.status === "retired").reduce((sum, c) => sum + c.tonnes, 0);
  const totalValue = CREDITS.reduce((sum, c) => sum + c.tonnes * c.pricePerTonne, 0);

  return (
    <div className="space-y-6">
      {/* CUSTOMISE: DELETE this <DemoNotice> once real offset data is wired. */}
      <DemoNotice>
        Carbon credit portfolio data shown here is illustrative. Replace the
        CREDITS array in this file with your organisation&apos;s real offset holdings
        before publishing.
      </DemoNotice>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Credits", value: totalTonnes.toLocaleString("en-US"), unit: "tCO₂e", color: "var(--scope-1)" },
          { label: "Verified", value: verifiedTonnes.toLocaleString("en-US"), unit: "tCO₂e", color: "var(--scope-1)" },
          { label: "Retired", value: retiredTonnes.toLocaleString("en-US"), unit: "tCO₂e", color: "var(--scope-3)" },
          { label: "Portfolio Value", value: `$${(totalValue / 1000).toFixed(1)}k`, unit: "USD", color: "var(--scope-2)" },
        ].map((stat) => (
          <div key={stat.label} className="bg-card border border-border rounded-lg p-4">
            <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{stat.label}</p>
            <p className="mt-1 text-xl font-bold font-mono tabular-nums text-foreground">{stat.value}</p>
            <p className="text-[10px] text-muted-foreground">{stat.unit}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <Filter className="h-3.5 w-3.5 text-muted-foreground" />
        {(["ALL", "verified", "pending", "retired"] as const).map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)} className={cn("rounded-md px-2.5 py-1 text-xs font-medium transition-colors", statusFilter === s ? (s === "ALL" ? "bg-foreground/10 text-foreground" : STATUS_BADGE[s as OffsetStatus].cls) : "text-muted-foreground hover:text-foreground")}>
            {s === "ALL" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {/* Credit cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((credit) => (
          <div key={credit.id} className="bg-card border border-border rounded-lg p-5 hover:border-primary/20 transition-colors space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-medium", TYPE_COLOR[credit.type])}>
                  {TYPE_LABEL[credit.type]}
                </span>
              </div>
              <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", STATUS_BADGE[credit.status].cls)}>
                {STATUS_BADGE[credit.status].label}
              </span>
            </div>

            {/* Project name */}
            <p className="text-sm font-semibold text-foreground">{credit.project}</p>

            {/* Meta */}
            <div className="flex flex-wrap gap-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {credit.location}</span>
              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Vintage {credit.vintage}</span>
              <span className="flex items-center gap-1"><Shield className="h-3 w-3" /> {credit.registry}</span>
            </div>

            {/* Volume + price */}
            <div className="flex items-end justify-between border-t border-border pt-3">
              <div>
                <p className="font-mono text-lg font-bold text-foreground tabular-nums">{credit.tonnes.toLocaleString("en-US")}</p>
                <p className="text-[10px] text-muted-foreground">tCO₂e</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-xs text-muted-foreground">${credit.pricePerTonne}/tonne</p>
                <p className="font-mono text-sm font-semibold text-foreground">${(credit.tonnes * credit.pricePerTonne).toLocaleString("en-US")}</p>
              </div>
            </div>

            {/* Co-benefits */}
            <div className="flex flex-wrap gap-1">
              {credit.coBenefits.map((b) => (
                <span key={b} className="rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[9px] text-muted-foreground">{b}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
