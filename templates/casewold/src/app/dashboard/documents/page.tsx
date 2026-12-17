/* DEMO_CONTENT
 * Casewold — Document Vault.
 * File grid with type icons, version history badges, and matter filters.
 */
"use client";

import { useState, useRef } from "react";
import {
  FileText,
  FileImage,
  FileSpreadsheet,
  Search,
  Upload,
  FolderOpen,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface DocFile {
  id: string;
  name: string;
  ext: "pdf" | "docx" | "xlsx" | "jpg" | "png";
  matter: string;
  size: string;
  versions: number;
  modified: string;
  modifiedBy: string;
}

const FILES: DocFile[] = [
  { id: "f1", name: "Witness_Statement_Harrison_v2", ext: "pdf", matter: "Harrison v. Meridian Corp", size: "1.4 MB", versions: 2, modified: "May 3, 2026", modifiedBy: "James Okafor" },
  { id: "f2", name: "SPA_Revised_Draft_v3", ext: "docx", matter: "Blackwood Merger: NDA & SPA", size: "680 KB", versions: 3, modified: "May 3, 2026", modifiedBy: "Nadia Christodoulou" },
  { id: "f3", name: "Probate_Inventory_Final", ext: "xlsx", matter: "Estate of R. Holloway", size: "220 KB", versions: 1, modified: "May 2, 2026", modifiedBy: "Priya Sharma" },
  { id: "f4", name: "Nguyen_USPTO_Application", ext: "pdf", matter: "Nguyen IP Portfolio Registration", size: "3.2 MB", versions: 1, modified: "May 2, 2026", modifiedBy: "Tom Whitfield" },
  { id: "f5", name: "NDA_Executed_Blackwood", ext: "pdf", matter: "Blackwood Merger: NDA & SPA", size: "850 KB", versions: 1, modified: "Apr 28, 2026", modifiedBy: "Eleanor Voss" },
  { id: "f6", name: "Park_Search_Report_Final", ext: "pdf", matter: "Park Residential Conveyance", size: "1.1 MB", versions: 1, modified: "May 1, 2026", modifiedBy: "Tom Whitfield" },
  { id: "f7", name: "Harrison_Claim_Form_N1", ext: "pdf", matter: "Harrison v. Meridian Corp", size: "420 KB", versions: 2, modified: "Apr 15, 2026", modifiedBy: "Eleanor Voss" },
  { id: "f8", name: "Blackwood_Due_Diligence_Checklist", ext: "xlsx", matter: "Blackwood Merger: NDA & SPA", size: "310 KB", versions: 4, modified: "Apr 30, 2026", modifiedBy: "Nadia Christodoulou" },
];

const ALL_MATTERS = Array.from(new Set(FILES.map((f) => f.matter)));

const EXT_ICONS: Record<DocFile["ext"], typeof FileText> = {
  pdf: FileText,
  docx: FileText,
  xlsx: FileSpreadsheet,
  jpg: FileImage,
  png: FileImage,
};

const EXT_COLORS: Record<DocFile["ext"], string> = {
  pdf: "text-[var(--severity-error)] [background:color-mix(in_srgb,var(--severity-error)_10%,transparent)] [border-color:color-mix(in_srgb,var(--severity-error)_20%,transparent)]",
  docx: "text-[var(--severity-info)] [background:color-mix(in_srgb,var(--severity-info)_10%,transparent)] [border-color:color-mix(in_srgb,var(--severity-info)_20%,transparent)]",
  xlsx: "text-[var(--severity-success)] [background:color-mix(in_srgb,var(--severity-success)_10%,transparent)] [border-color:color-mix(in_srgb,var(--severity-success)_20%,transparent)]",
  jpg: "text-[var(--severity-warning)] [background:color-mix(in_srgb,var(--severity-warning)_10%,transparent)] [border-color:color-mix(in_srgb,var(--severity-warning)_20%,transparent)]",
  png: "text-[var(--severity-warning)] [background:color-mix(in_srgb,var(--severity-warning)_10%,transparent)] [border-color:color-mix(in_srgb,var(--severity-warning)_20%,transparent)]",
};

export default function DocumentsPage() {
  const [search, setSearch] = useState("");
  const [matterFilter, setMatterFilter] = useState<string>("All");
  const [view, setView] = useState<"grid" | "list">("list");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = FILES.filter((f) => {
    const matchSearch = f.name.toLowerCase().includes(search.toLowerCase());
    const matchMatter = matterFilter === "All" || f.matter === matterFilter;
    return matchSearch && matchMatter;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Practice</p>
          <h1 className="text-2xl font-semibold tracking-tight">Document Vault</h1>
          <p className="text-sm text-muted-foreground">{FILES.length} files across {ALL_MATTERS.length} matters</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView("list")}
            className={`h-8 w-8 rounded-lg border flex items-center justify-center transition-colors ${view === "list" ? "border-(--brand-accent)/30 bg-(--brand-accent)/10 text-(--brand-accent-text)" : "border-tint/10 text-muted-foreground hover:border-tint/20"}`}
            aria-label="List view"
            aria-pressed={view === "list"}
          >
            <FolderOpen className="h-4 w-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
            className="sr-only"
            tabIndex={-1}
            aria-label="Choose files to upload"
            onChange={(e) => {
              if (e.target.files?.length) {
                // [DEMO_CONTENT: replace with your upload API call — e.target.files contains the selected files]
                e.target.value = "";
              }
            }}
          />
          <Button size="sm" onClick={() => fileInputRef.current?.click()}>
            <Upload className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Upload
          </Button>
        </div>
      </header>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search files…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 w-full sm:w-48 rounded-lg border border-(--border-subtle) bg-(--bg-elevated) pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)"
            aria-label="Search files"
          />
        </div>
        <select
          value={matterFilter}
          onChange={(e) => setMatterFilter(e.target.value)}
          className="h-9 rounded-lg border border-(--border-subtle) bg-(--bg-elevated) px-3 text-sm text-(--text-primary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)"
          aria-label="Filter by matter"
        >
          <option value="All">All matters</option>
          {ALL_MATTERS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      {/* Mobile: stacked card list */}
      <div className="sm:hidden rounded-xl border border-(--border-subtle) bg-(--bg-elevated) divide-y divide-(--border-subtle)">
        {filtered.map((f) => {
          const Icon = EXT_ICONS[f.ext];
          return (
            <div key={f.id} className="flex items-start gap-3 px-4 py-3 hover:bg-tint/3 transition-colors">
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${EXT_COLORS[f.ext]}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-(--text-primary)">{f.name}</p>
                <p className="truncate text-xs text-muted-foreground">{f.matter}</p>
                <div className="mt-1 flex items-center gap-2 text-[10px] text-muted-foreground">
                  <span className="uppercase">.{f.ext}</span>
                  <span className="text-(--text-tertiary)">·</span>
                  <span>{f.size}</span>
                  <span className="text-(--text-tertiary)">·</span>
                  <span>{f.modified.replace(", 2026", "")}</span>
                  {f.versions > 1 && (
                    <>
                      <span className="text-(--text-tertiary)">·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                        v{f.versions}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <button
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-xs text-(--brand-accent-text) hover:text-(--brand-accent-text) hover:bg-tint/5 transition-colors"
                aria-label={`Download ${f.name}`}
              >
                ↓
              </button>
            </div>
          );
        })}
      </div>

      {/* Desktop: table */}
      <div className="hidden sm:block rounded-xl border border-(--border-subtle) bg-(--bg-elevated) overflow-x-auto">
        <table className="w-full min-w-[640px] table-fixed">
          <colgroup>
            <col className="w-[33.33%]" />
            <col className="w-[25%]" />
            <col className="w-[16.67%]" />
            <col className="w-[8.33%]" />
            <col className="w-[8.33%]" />
            <col className="w-[8.33%]" />
          </colgroup>
          <thead>
            <tr className="bg-tint/3 text-[10px] uppercase tracking-widest text-muted-foreground">
              <th scope="col" className="px-5 py-2.5 text-left font-medium">Name</th>
              <th scope="col" className="px-5 py-2.5 text-left font-medium">Matter</th>
              <th scope="col" className="px-5 py-2.5 text-left font-medium">Modified</th>
              <th scope="col" className="px-5 py-2.5 text-center font-medium">Ver.</th>
              <th scope="col" className="px-5 py-2.5 text-center font-medium">Size</th>
              <th scope="col" className="px-5 py-2.5 sr-only">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((f) => {
              const Icon = EXT_ICONS[f.ext];
              return (
                <tr key={f.id} className="border-t border-(--border-subtle) hover:bg-tint/3 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${EXT_COLORS[f.ext]}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-(--text-primary)">{f.name}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">.{f.ext}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-muted-foreground truncate max-w-0">{f.matter}</td>
                  <td className="px-5 py-3.5">
                    <p className="text-xs text-(--text-secondary)">{f.modified.replace(", 2026", "")}</p>
                    <p className="text-[10px] text-muted-foreground">{f.modifiedBy.split(" ")[0]}</p>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    {f.versions > 1 ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full border border-tint/10 bg-tint/5 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                        <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                        v{f.versions}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">v1</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-center text-xs text-muted-foreground">{f.size}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button className="inline-flex h-9 w-9 items-center justify-center rounded-md text-xs text-(--brand-accent-text) hover:text-(--brand-accent-text) hover:bg-tint/5 transition-colors" aria-label={`Download ${f.name}`}>
                      ↓
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

