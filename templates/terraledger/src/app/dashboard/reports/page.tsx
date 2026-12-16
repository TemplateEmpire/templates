"use client";

/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */

// NOTE: This page renders a simulated "generated report" preview — a white-background corporate
// document (CDP / CSRD / TCFD format). The inline hardcoded light-mode colours below are intentional:
// they represent the DOCUMENT template's fixed branding, not the app UI theme. The report renders
// as a standalone printable artefact and must not inherit the dark app background.

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Download, Share2, Pencil, Plus, TrendingDown } from "lucide-react";
import { DemoNotice } from "@/components/ui/demo-notice";
import { SITE_CONFIG } from "@/config/site";

interface Report {
  id: string;
  title: string;
  status: "Published" | "Draft" | "Archived";
  date: string;
  period: string;
}

// CUSTOMISE: Replace with your API call — fetch reports list for the current organisation
const REPORTS: Report[] = [
  { id: "r1", title: "FY 2024 Annual Report",     status: "Published", date: "Dec 2024", period: "Jan–Dec 2024" },
  { id: "r2", title: "H1 2025 CSRD Disclosure",   status: "Draft",     date: "Jun 2025", period: "Jan–Jun 2025" },
  { id: "r3", title: "Q1 2025 Board Update",       status: "Published", date: "Apr 2025", period: "Jan–Mar 2025" },
  { id: "r4", title: "Scope 3 Deep Dive",          status: "Archived",  date: "Feb 2025", period: "FY 2024" },
];

function statusBadge(status: Report["status"]) {
  if (status === "Published") return "bg-[color:var(--positive)]/10 text-[color:var(--positive-text)] border-[color:var(--positive)]/20";
  if (status === "Draft")     return "bg-[color:var(--scope-3)]/10 text-[color:var(--scope-3)] border-[color:var(--scope-3)]/20";
  return "bg-muted text-muted-foreground border-border";
}

function ReportPreview({ report }: { report: Report }) {
  // Intentional: this simulates a printed PDF report — always light/white regardless of theme.
  // Scope / positive / negative colours pull from the design-system tokens (`--scope-*`,
  // `--positive-text`, `--negative-text`) so rebranding the palette flows through here.
  // Grayscale tones stay as literal hex to preserve the "printed page" look in dark mode.
  return (
    <div className="bg-[var(--report-bg)] rounded-xl border border-border shadow-sm overflow-hidden text-[var(--report-ink)]">
      {/* Cover */}
      <div className="px-8 py-10 text-white" style={{ backgroundColor: "var(--scope-1)" }}>
        <div className="flex items-center gap-2 mb-6 text-white/80">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 2C7 2 4.5 4.5 4.5 7.5c0 2 1 3.7 2.5 4.7V14h6v-1.8c1.5-1 2.5-2.7 2.5-4.7C15.5 4.5 13 2 10 2zm0 13l1 3H9l1-3z" />
          </svg>
          <span className="text-sm font-semibold tracking-wide">{SITE_CONFIG.name}</span>
        </div>
        <h2 className="text-2xl font-bold leading-tight mb-2">{report.title}</h2>
        <p className="text-sm text-white/80">Boreal · {report.period}</p>
      </div>

      {/* Body */}
      <div className="px-8 py-6 space-y-6">
        {/* Executive Summary */}
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "var(--scope-1)" }}>Executive Summary</h3>
          <p className="text-sm text-[var(--report-muted)] leading-relaxed">
            Boreal reduced total GHG emissions by 12.4% year-over-year, achieving 25,808 tCO₂e against a FY 2023 baseline of 29,460 tCO₂e.
            Scope 3 supply-chain engagement programmes drove the majority of reductions, with key supplier Anvil Components committing
            to a 30% reduction target by 2026. We remain on track toward our Science Based Target of 22,000 tCO₂e by FY 2027.
          </p>
        </section>

        {/* Scope Breakdown */}
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "var(--scope-1)" }}>Scope Breakdown</h3>
          <div className="space-y-2">
            {[
              { label: "Scope 1: Direct", pct: 15, color: "var(--scope-1)", value: "3,935 tCO₂e" },
              { label: "Scope 2: Electricity", pct: 11, color: "var(--scope-2)", value: "2,863 tCO₂e" },
              { label: "Scope 3: Supply Chain", pct: 74, color: "var(--scope-3)", value: "19,010 tCO₂e" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-xs text-[var(--report-muted)] mb-1">
                  <span>{item.label}</span>
                  <span className="font-mono">{item.value}</span>
                </div>
                <div className="h-2 rounded-full bg-[var(--report-track)]">
                  <div className="h-2 rounded-full" style={{ width: `${item.pct}%`, backgroundColor: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* YoY */}
        <section className="flex items-center gap-8">
          <div>
            <p className="text-xs text-[var(--report-subtle)] mb-0.5">FY 2024 Total</p>
            <p className="text-2xl font-bold text-[var(--report-ink)]">25,808 <span className="text-sm font-normal">tCO₂e</span></p>
          </div>
          <div className="flex items-center gap-1.5" style={{ color: "var(--positive-text)" }}>
            <TrendingDown className="h-5 w-5" />
            <span className="text-lg font-bold">−12.4%</span>
          </div>
          <div>
            <p className="text-xs text-[var(--report-subtle)] mb-0.5">FY 2023 Total</p>
            <p className="text-2xl font-bold text-[var(--report-ink)]">29,460 <span className="text-sm font-normal">tCO₂e</span></p>
          </div>
        </section>

        {/* Target progress */}
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "var(--scope-1)" }}>SBTi Target Progress</h3>
          <div className="flex justify-between text-xs text-[var(--report-muted)] mb-1">
            <span>Current: 25,808 tCO₂e</span>
            <span>Target: 22,000 tCO₂e</span>
          </div>
          <div className="h-3 rounded-full bg-[var(--report-track)] relative overflow-hidden">
            <div className="h-3 rounded-full" style={{ width: "75%", backgroundColor: "var(--scope-1)" }} />
            <div className="absolute right-[24.5%] top-0 bottom-0 w-0.5" style={{ backgroundColor: "var(--negative-text)" }} />
          </div>
          <p className="text-[10px] text-[var(--report-subtle)] mt-1">75% of way to SBTi target · 3,808 tCO₂e remaining</p>
        </section>
      </div>

      <div className="px-8 py-3 border-t border-[var(--report-track)] bg-[var(--report-page-muted)]">
        {/* CUSTOMISE: Replace compliance badges with your own methodology claims */}
        <p className="text-[10px] text-[var(--report-caption)] text-center">Prepared with {SITE_CONFIG.name} · GHG Protocol · CSRD · ISO 14064-1</p>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const [activeId, setActiveId] = useState("r1");
  const activeReport = REPORTS.find((r) => r.id === activeId) ?? REPORTS[0]!;

  return (
    <>
      {/* CUSTOMISE: DELETE this <DemoNotice> once you wire reports to real emissions data. */}
      <DemoNotice>
        Report titles, emissions totals, SBTi progress, and the sample
        &ldquo;Boreal&rdquo; reporting client are illustrative. Replace with
        your real reporting pipeline before publishing.
      </DemoNotice>

      <div className="flex flex-col gap-4 md:flex-row md:h-[calc(100vh-140px)] md:min-h-[600px]">
        {/* Report list */}
        <div className="animate-fade-up flex flex-col gap-3 md:w-72 md:shrink-0">
          <Button size="sm" className="gap-2 w-full">
            <Plus className="h-4 w-4" /> New Report
          </Button>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-1 md:flex-1 md:overflow-y-auto md:space-y-0">
            {REPORTS.map((r) => (
              <button
                key={r.id}
                onClick={() => setActiveId(r.id)}
                className={cn(
                  "w-full text-left px-3 py-3 rounded-lg border transition-colors",
                  activeId === r.id
                    ? "border-[color:var(--scope-1)] bg-accent"
                    : "border-border bg-card hover:border-[color:var(--scope-1)]/40 hover:bg-accent/40",
                )}
              >
                <p className="text-sm font-medium text-foreground truncate">{r.title}</p>
                <div className="flex items-center justify-between mt-1.5">
                  <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded-full border", statusBadge(r.status))}>
                    {r.status}
                  </span>
                  <span className="text-xs text-muted-foreground">{r.date}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Preview */}
        <div
          className="animate-fade-up flex-1 flex flex-col gap-3 min-w-0"
          style={{ animationDelay: '100ms' }}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={cn("text-xs border", statusBadge(activeReport.status))}>
              {activeReport.status}
            </Badge>
            <span className="text-sm text-muted-foreground flex-1 truncate min-w-0">{activeReport.title}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button size="sm" aria-label="Export PDF" className="gap-1.5 text-xs min-h-11 min-w-11">
                <Download className="h-3.5 w-3.5" /><span className="hidden sm:inline">Export PDF</span>
              </Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs hidden sm:flex min-h-11 min-w-11">
                <Share2 className="h-3.5 w-3.5" /> Share
              </Button>
              <Button size="sm" variant="ghost" className="gap-1.5 text-xs hidden sm:flex min-h-11 min-w-11">
                <Pencil className="h-3.5 w-3.5" /> Edit
              </Button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div key={activeId} className="animate-fade-up">
              <ReportPreview report={activeReport} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
