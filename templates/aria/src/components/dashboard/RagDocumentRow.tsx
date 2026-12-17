/* DEMO_CONTENT */
/*
 * Demo RAG document row. Replace seeded document metadata, no-op preview /
 * re-embed / download / delete actions, and index-status assumptions before
 * using with a production retrieval pipeline.
 */

"use client";

import { useState } from "react";
import {
  MoreHorizontal, Eye, RefreshCw, Download, Trash2, FileText,
} from "lucide-react";
import type { Document } from "./rag-data";
import { STATUS_CONFIG, FILE_ICONS, getSimilarityColor } from "./rag-data";

interface RagDocumentRowProps {
  doc: Document;
  selected: boolean;
  onToggleSelect: () => void;
  expanded: boolean;
  onToggleExpand: () => void;
  menuOpen: boolean;
  onToggleMenu: () => void;
}

export function RagDocumentRow({
  doc, selected, onToggleSelect, expanded, onToggleExpand, menuOpen, onToggleMenu,
}: RagDocumentRowProps) {
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const status = STATUS_CONFIG[doc.status];

  // Reset the delete-confirm prompt when the row's menu closes. Done during
  // render via a previous-value tracker (React's recommended pattern for
  // adjusting state on a prop change) rather than an effect. This avoids the extra
  // render and the set-state-in-effect cascade the linter warns about.
  const [prevMenuOpen, setPrevMenuOpen] = useState(menuOpen);
  if (menuOpen !== prevMenuOpen) {
    setPrevMenuOpen(menuOpen);
    if (!menuOpen) setDeleteConfirm(false);
  }
  const StatusIcon = status.icon;
  const TypeIcon = FILE_ICONS[doc.type] || FileText;
  const detailsId = `rag-document-details-${doc.id}`;
  const menuId = `rag-document-menu-${doc.id}`;

  return (
    <tr
      className={`border-b border-(--glass-5) last:border-0 transition-colors ${
        selected ? "bg-(--brand-accent)/5" : "hover:bg-(--glass-2)"
      }`}
    >
      <td className="px-4 py-3">
        <label className="inline-flex min-h-6 min-w-6 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11 cursor-pointer items-center justify-center">
          <input type="checkbox" checked={selected} onChange={onToggleSelect} aria-label={`Select ${doc.name}`} className="h-4 w-4 rounded accent-(--brand-accent)" />
        </label>
      </td>
      <td className="px-4 py-3">
        <button
          type="button"
          onClick={onToggleExpand}
          className="flex min-h-11 items-center gap-2 text-left"
          aria-expanded={expanded}
          aria-controls={detailsId}
        >
          <TypeIcon className="h-4 w-4 shrink-0 text-(--text-tertiary)" />
          <span className="font-medium text-(--text-primary)">{doc.name}</span>
        </button>
      </td>
      <td className="hidden px-4 py-3 text-(--text-secondary) md:table-cell">{doc.type}</td>
      <td className="px-4 py-3 text-(--text-secondary)">{doc.size}</td>
      <td className="px-4 py-3 font-mono text-xs text-(--text-secondary)">{doc.chunks > 0 ? doc.chunks.toLocaleString("en-US") : doc.status === "processing" ? "Pending" : "Not available"}</td>
      <td className="hidden px-4 py-3 lg:table-cell">
        {doc.similarity > 0 ? (
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-(--glass-10)">
              <div className="h-full rounded-full" style={{ width: `${doc.similarity * 100}%`, backgroundColor: getSimilarityColor(doc.similarity) }} />
            </div>
            <span className="text-xs text-(--text-tertiary)">{(doc.similarity * 100).toFixed(0)}%</span>
          </div>
        ) : (
          <span className="text-xs text-(--text-tertiary)">{"Not scored"}</span>
        )}
      </td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${status.bg} ${status.color}`}>
          <StatusIcon className="h-3 w-3" />{status.label}
        </span>
      </td>
      <td className="px-4 py-3 text-(--text-tertiary)">{doc.date}</td>
      <td className="relative px-4 py-3">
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
          <div id={menuId} className="absolute top-full right-4 z-10 mt-1 w-40 rounded-xl border border-(--glass-10) bg-(--bg-elevated) py-1 shadow-xl">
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
      </td>
    </tr>
  );
}
