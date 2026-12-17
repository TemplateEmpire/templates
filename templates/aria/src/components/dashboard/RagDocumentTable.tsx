/* DEMO_CONTENT */
/*
 * Demo RAG document table. Replace seeded document names, embedding-model
 * labels, index metrics, and no-op document actions before using with a
 * production retrieval pipeline.
 */

"use client";

import { Fragment, useState } from "react";
import { Search, FolderOpen, MoreHorizontal, Eye, RefreshCw, Download, Trash2, FileText } from "lucide-react";
import type { Document, DocStatus } from "./rag-data";
import { DOCUMENTS, STATUS_CONFIG, FILE_ICONS, getSimilarityColor } from "./rag-data";
import { RagDocumentRow } from "./RagDocumentRow";
import { SITE_CONFIG } from "@/lib/site-config";

interface RagDocumentTableProps {
  filteredDocs: Document[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: DocStatus | "all";
  onStatusFilterChange: (s: DocStatus | "all") => void;
  selectedDocs: Set<number>;
  toggleSelect: (id: number) => void;
  toggleAll: () => void;
  activeMenu: number | null;
  setActiveMenu: (id: number | null) => void;
  expandedDoc: number | null;
  setExpandedDoc: (id: number | null) => void;
}

function MobileDocCard({ doc, selected, onToggleSelect, menuOpen, onToggleMenu }: {
  doc: Document;
  selected: boolean;
  onToggleSelect: () => void;
  menuOpen: boolean;
  onToggleMenu: () => void;
}) {
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const status = STATUS_CONFIG[doc.status];

  // Reset the delete-confirm prompt when the card's menu closes. Done during
  // render via a previous-value tracker (React's recommended pattern for
  // adjusting state on a prop change) rather than an effect. That avoids the extra
  // render and the set-state-in-effect cascade the linter warns about.
  const [prevMenuOpen, setPrevMenuOpen] = useState(menuOpen);
  if (menuOpen !== prevMenuOpen) {
    setPrevMenuOpen(menuOpen);
    if (!menuOpen) setDeleteConfirm(false);
  }
  const StatusIcon = status.icon;
  const TypeIcon = FILE_ICONS[doc.type] || FileText;
  const menuId = `rag-document-mobile-menu-${doc.id}`;

  return (
    <div className={`border-b border-(--glass-5) p-4 transition-colors ${selected ? "bg-(--brand-accent)/5" : ""}`}>
      <div className="flex items-start gap-3">
        <label className="mt-0.5 inline-flex min-h-6 min-w-6 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11 cursor-pointer items-center justify-center">
          <input type="checkbox" checked={selected} onChange={onToggleSelect} aria-label={`Select ${doc.name}`} className="h-4 w-4 rounded accent-(--brand-accent)" />
        </label>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <TypeIcon className="h-4 w-4 shrink-0 text-(--text-tertiary)" />
              <span className="font-medium text-sm text-(--text-primary) truncate">{doc.name}</span>
            </div>
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={onToggleMenu}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-md text-(--text-tertiary) hover:text-(--text-secondary) hover:bg-(--glass-5) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
                aria-label={`Actions for ${doc.name}`}
                aria-expanded={menuOpen}
                aria-controls={menuOpen ? menuId : undefined}
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
              {menuOpen && (
                <div id={menuId} className="absolute top-full right-0 z-10 mt-1 w-40 rounded-xl border border-(--glass-10) bg-(--bg-elevated) py-1 shadow-xl">
                  <button type="button" className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-xs text-(--text-secondary) hover:bg-(--glass-5)"><Eye className="h-4 w-4" /> Preview Chunks</button>
                  <button type="button" className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-xs text-(--text-secondary) hover:bg-(--glass-5)"><RefreshCw className="h-4 w-4" /> Re-embed</button>
                  <button type="button" className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-xs text-(--text-secondary) hover:bg-(--glass-5)"><Download className="h-4 w-4" /> Download</button>
                  <div className="my-1 border-t border-(--glass-5)" />
                  {deleteConfirm ? (
                    <div className="px-3 py-2 space-y-2">
                      <p className="text-xs text-(--text-secondary)">Delete this document?</p>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setDeleteConfirm(false)} className="flex-1 rounded-md border border-(--glass-10) py-1 text-xs text-(--text-secondary) hover:bg-(--glass-5)">Cancel</button>
                        <button type="button" className="flex-1 rounded-md bg-severity-error/10 py-1 text-xs text-severity-error hover:bg-severity-error/20">Delete</button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" onClick={() => setDeleteConfirm(true)} className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-xs text-severity-error hover:bg-(--glass-5)"><Trash2 className="h-4 w-4" /> Delete</button>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-(--text-tertiary)">
            <span>{doc.type}</span>
            <span>{doc.size}</span>
            {doc.chunks > 0 && <span className="font-mono">{doc.chunks.toLocaleString("en-US")} chunks</span>}
            <span>{doc.date}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${status.bg} ${status.color}`}>
              <StatusIcon className="h-3 w-3" />{status.label}
            </span>
            {doc.similarity > 0 && (
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-12 overflow-hidden rounded-full bg-(--glass-10)">
                  <div className="h-full rounded-full" style={{ width: `${doc.similarity * 100}%`, backgroundColor: getSimilarityColor(doc.similarity) }} />
                </div>
                <span className="text-xs text-(--text-tertiary)">{(doc.similarity * 100).toFixed(0)}%</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function RagDocumentTable({
  filteredDocs, searchQuery, onSearchChange,
  statusFilter, onStatusFilterChange,
  selectedDocs, toggleSelect, toggleAll,
  activeMenu, setActiveMenu,
  expandedDoc, setExpandedDoc,
}: RagDocumentTableProps) {
  return (
    <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)]">
      <div className="flex flex-wrap items-center gap-3 border-b border-(--glass-5) p-4">
        <FolderOpen className="h-4 w-4 text-(--text-tertiary)" />
        <h2 className="text-sm font-semibold text-(--text-primary)">Documents</h2>
        <span className="rounded-full bg-(--bg-elevated) px-2 py-0.5 text-xs text-(--text-tertiary)">{filteredDocs.length}</span>
        <div className="flex items-center gap-1 rounded-xl border border-(--glass-10) p-0.5">
          {(["all", "embedded", "processing", "failed"] as const).map((s) => (
            <button key={s} type="button" aria-pressed={statusFilter === s} onClick={() => onStatusFilterChange(s)} className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize transition-colors md:min-h-7 md:min-w-0 ${statusFilter === s ? "bg-(--bg-elevated) text-(--text-primary)" : "text-(--text-tertiary) hover:text-(--text-secondary)"}`}>{s}</button>
          ))}
        </div>
        <div className="relative ml-auto w-full sm:w-auto">
          <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-(--text-tertiary)" />
          <input type="text" placeholder="Search documents..." value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} aria-label="Search documents" className="w-full rounded-lg border border-(--glass-10) bg-(--bg-elevated) py-1.5 pr-3 pl-9 text-xs text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none" />
        </div>
      </div>

      {/* Desktop: table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-(--glass-5) text-xs text-(--text-tertiary)">
              <th className="px-4 py-3 font-medium" scope="col" aria-label="Selection">
                <label className="inline-flex min-h-6 min-w-6 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11 cursor-pointer items-center justify-center">
                  <input type="checkbox" checked={selectedDocs.size === filteredDocs.length && filteredDocs.length > 0} onChange={toggleAll} aria-label="Select all documents" className="h-4 w-4 rounded accent-(--brand-accent)" />
                </label>
              </th>
              <th className="px-4 py-3 font-medium" scope="col">Name</th>
              <th className="hidden px-4 py-3 font-medium md:table-cell" scope="col">Type</th>
              <th className="px-4 py-3 font-medium" scope="col">Size</th>
              <th className="px-4 py-3 font-medium" scope="col">Chunks</th>
              <th className="hidden px-4 py-3 font-medium lg:table-cell" scope="col">Similarity</th>
              <th className="px-4 py-3 font-medium" scope="col">Status</th>
              <th className="px-4 py-3 font-medium" scope="col">Date</th>
              <th className="px-4 py-3 font-medium" scope="col" aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {filteredDocs.map((doc) => (
              <Fragment key={doc.id}>
                <RagDocumentRow
                  doc={doc}
                  selected={selectedDocs.has(doc.id)}
                  onToggleSelect={() => toggleSelect(doc.id)}
                  expanded={expandedDoc === doc.id}
                  onToggleExpand={() => setExpandedDoc(expandedDoc === doc.id ? null : doc.id)}
                  menuOpen={activeMenu === doc.id}
                  onToggleMenu={() => setActiveMenu(activeMenu === doc.id ? null : doc.id)}
                />
                {expandedDoc === doc.id && (
                  <tr id={`rag-document-details-${doc.id}`} className="border-b border-(--glass-5) bg-(--bg-elevated)">
                    <td colSpan={9} className="px-4 py-3 text-xs text-(--text-tertiary)">
                      {doc.name} has {doc.chunks.toLocaleString("en-US")} chunks and a {Math.round(doc.similarity * 100)}% similarity score in this demo index.
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: card list */}
      <div className="md:hidden">
        <div className="flex items-center gap-2 border-b border-(--glass-5) px-4 py-2">
          <label className="inline-flex min-h-6 min-w-6 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11 cursor-pointer items-center justify-center">
            <input type="checkbox" checked={selectedDocs.size === filteredDocs.length && filteredDocs.length > 0} onChange={toggleAll} aria-label="Select all documents" className="h-4 w-4 rounded accent-(--brand-accent)" />
          </label>
          <span className="text-xs text-(--text-tertiary)">Select all</span>
        </div>
        {filteredDocs.map((doc) => (
          <MobileDocCard
            key={doc.id}
            doc={doc}
            selected={selectedDocs.has(doc.id)}
            onToggleSelect={() => toggleSelect(doc.id)}
            menuOpen={activeMenu === doc.id}
            onToggleMenu={() => setActiveMenu(activeMenu === doc.id ? null : doc.id)}
          />
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-(--glass-5) px-4 py-3 text-xs text-(--text-tertiary)">
        <span>Showing {filteredDocs.length} of {DOCUMENTS.length} documents</span>
        <div className="flex flex-wrap items-center gap-2">
          <span>Embedding model: {SITE_CONFIG.name} Embed v1</span>
          <span className="hidden sm:block h-1 w-1 rounded-full bg-(--text-tertiary)" />
          <span>Chunk size: 512 tokens</span>
          <span className="hidden sm:block h-1 w-1 rounded-full bg-(--text-tertiary)" />
          <span>Overlap: 64 tokens</span>
        </div>
      </div>
    </div>
  );
}
