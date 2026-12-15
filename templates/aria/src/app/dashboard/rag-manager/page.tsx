/* DEMO_CONTENT */
/*
 * Dashboard surface: renders demo seed data imported from a sibling
 * `*-data.ts` file (look for the import at the top of the source).
 * The data file carries the canonical replacement checklist; this page is
 * presentation only. Developers must replace seed data, plan limits, demo
 * counts, fake usernames, fake emails, and any plausible-looking metrics
 * before publishing. See DEMO_CONTENT.md for the full list.
 */

"use client";

import { useState } from "react";
import {
  FileText, Trash2, RefreshCw, Grid3x3, Layers, HardDrive, ArrowUpRight,
} from "lucide-react";
import { useCountUp } from "@/hooks/use-count-up";
import { DOCUMENTS, getSimilarityColor } from "@/components/dashboard/rag-data";
import type { DocStatus } from "@/components/dashboard/rag-data";
import { RagUploadZone } from "@/components/dashboard/RagUploadZone";
import { RagProcessingBar } from "@/components/dashboard/RagProcessingBar";
import { RagDocumentTable } from "@/components/dashboard/RagDocumentTable";

export default function RagManagerPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDocs, setSelectedDocs] = useState<Set<number>>(new Set());
  const [statusFilter, setStatusFilter] = useState<DocStatus | "all">("all");
  const [activeMenu, setActiveMenu] = useState<number | null>(null);
  const [expandedDoc, setExpandedDoc] = useState<number | null>(null);

  const filteredDocs = DOCUMENTS.filter((d) => {
    const matchesSearch = d.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalChunks = DOCUMENTS.reduce((sum, d) => sum + d.chunks, 0);
  const totalSizeBytes = DOCUMENTS.reduce((sum, d) => sum + d.sizeBytes, 0);
  const totalSizeMB = (totalSizeBytes / (1024 * 1024)).toFixed(1);
  const avgSimilarity = DOCUMENTS.filter((d) => d.similarity > 0).reduce((sum, d, _, arr) => sum + d.similarity / arr.length, 0);

  const docCounter = useCountUp({ end: DOCUMENTS.length });
  const chunkCounter = useCountUp({ end: totalChunks });
  const storageCounter = useCountUp({ end: Number.parseFloat(totalSizeMB), decimals: 1, suffix: " MB" });
  const simCounter = useCountUp({ end: Math.round(avgSimilarity * 100), suffix: "%" });

  const toggleSelect = (id: number) => {
    setSelectedDocs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };
  const toggleAll = () => {
    if (selectedDocs.size === filteredDocs.length) setSelectedDocs(new Set());
    else setSelectedDocs(new Set(filteredDocs.map((d) => d.id)));
  };

  return (
    <div className="space-y-6">
      <div className="animate-enter-lcp flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-(--text-primary)">RAG Manager</h1>
          <p className="text-sm text-(--text-tertiary)">Upload, chunk, and embed documents for retrieval-augmented generation.</p>
        </div>
        {selectedDocs.size > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-(--text-tertiary)">{selectedDocs.size} selected</span>
            <button type="button" className="flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-xl border border-(--glass-10) px-3 py-1.5 text-xs text-(--text-secondary) hover:border-(--glass-20) md:min-h-9">
              <RefreshCw className="h-3 w-3" /> Re-embed
            </button>
            <button type="button" className="flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-xl border border-severity-error/20 px-3 py-1.5 text-xs text-severity-error hover:border-severity-error/40 md:min-h-9">
              <Trash2 className="h-3 w-3" /> Delete
            </button>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-severity-info/10 text-severity-info"><FileText className="h-4 w-4" /></div>
            <span className="flex items-center gap-1 text-xs text-severity-success"><ArrowUpRight className="h-3 w-3" /> +2 this week</span>
          </div>
          <p ref={docCounter.ref} className="text-2xl font-bold text-(--text-primary)">{docCounter.formattedValue}</p>
          <p className="text-xs text-(--text-tertiary)">Total Documents</p>
        </div>
        <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-severity-success/10 text-severity-success"><Grid3x3 className="h-4 w-4" /></div>
            <span className="flex items-center gap-1 text-xs text-severity-success"><ArrowUpRight className="h-3 w-3" /> +847</span>
          </div>
          <p ref={chunkCounter.ref} className="text-2xl font-bold text-(--text-primary)">{chunkCounter.formattedValue}</p>
          <p className="text-xs text-(--text-tertiary)">Total Chunks</p>
        </div>
        <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--model-violet)]/10 text-[var(--model-violet)]"><HardDrive className="h-4 w-4" /></div>
          <p ref={storageCounter.ref} className="text-2xl font-bold text-(--text-primary)">{storageCounter.formattedValue}</p>
          <p className="text-xs text-(--text-tertiary)">Storage used</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-(--glass-10)">
            <div className="h-full rounded-full bg-[var(--model-violet)]" style={{ width: `${(Number.parseFloat(totalSizeMB) / 100) * 100}%` }} />
          </div>
          <p className="mt-1 text-xs text-(--text-tertiary)">{totalSizeMB} / 100 MB</p>
        </div>
        <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-(--brand-accent)/10 text-(--brand-accent-text)"><Layers className="h-4 w-4" /></div>
          <p ref={simCounter.ref} className="text-2xl font-bold text-(--text-primary)">{simCounter.formattedValue}</p>
          <p className="text-xs text-(--text-tertiary)">Avg Similarity Score</p>
          <div className="mt-2 flex gap-0.5">
            {DOCUMENTS.filter((d) => d.similarity > 0).map((d) => (
              <div key={d.id} className="h-4 flex-1 rounded-sm" style={{ backgroundColor: getSimilarityColor(d.similarity), opacity: 0.6 + d.similarity * 0.4 }} title={`${d.name}: ${(d.similarity * 100).toFixed(0)}%`} />
            ))}
          </div>
        </div>
      </div>

      <RagUploadZone />

      {DOCUMENTS.some((d) => d.status === "processing") && (
        <div className="space-y-3">
          {DOCUMENTS.filter((d) => d.status === "processing").map((doc) => (
            <RagProcessingBar key={doc.id} name={doc.name} />
          ))}
        </div>
      )}

      <div className="">
        <RagDocumentTable
          filteredDocs={filteredDocs}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          selectedDocs={selectedDocs}
          toggleSelect={toggleSelect}
          toggleAll={toggleAll}
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
          expandedDoc={expandedDoc}
          setExpandedDoc={setExpandedDoc}
        />
      </div>
    </div>
  );
}
