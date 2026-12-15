/* DEMO_CONTENT */
/*
 * Demo upload surface. Replace the accepted-file guidance, placeholder URL,
 * and no-op upload/import behaviour before connecting this to production
 * ingestion infrastructure.
 */

"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";

export function RagUploadZone() {
  const [dragOver, setDragOver] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [importUrlOpen, setImportUrlOpen] = useState(false);
  const [importUrl, setImportUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importPanelId = "rag-import-url-panel";

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); }}
      className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
        dragOver
          ? "border-(--brand-accent) bg-(--brand-accent)/5"
          : "border-(--glass-10) bg-(--bg-surface) hover:border-(--glass-20)"
      }`}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-(--brand-accent)/10">
        <Upload className="h-5 w-5 text-(--brand-accent-text)" />
      </div>
      <p className="mb-1 text-sm font-medium text-(--text-primary)">
        Drop files here or click to upload
      </p>
      <p className="mb-3 text-xs text-(--text-tertiary)">
        PDF, DOCX, MD, HTML, CSV, TXT - up to 50 MB per file
      </p>
      <div className="flex items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.md,.html,.csv,.txt"
          className="sr-only"
          aria-label="Choose RAG source files"
          tabIndex={-1}
          onChange={(event) => {
            setSelectedFiles(Array.from(event.target.files ?? [], (file) => file.name));
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="min-h-11 rounded-xl bg-(--brand-accent) px-4 py-2 text-xs font-medium text-brand-accent-foreground hover:bg-(--brand-accent-hover)"
        >
          Browse Files
        </button>
        <button
          type="button"
          aria-expanded={importUrlOpen}
          aria-controls={importPanelId}
          onClick={() => setImportUrlOpen((open) => !open)}
          className="min-h-11 rounded-xl border border-(--glass-10) px-4 py-2 text-xs text-(--text-secondary) hover:border-(--glass-20)"
        >
          Import from URL
        </button>
      </div>
      {selectedFiles.length > 0 && (
        <p className="mt-3 text-xs text-(--text-tertiary)" role="status" aria-live="polite">
          Selected {selectedFiles.length} file{selectedFiles.length === 1 ? "" : "s"}: {selectedFiles.join(", ")}
        </p>
      )}
      {importUrlOpen && (
        <div id={importPanelId} className="mt-4 w-full max-w-md rounded-xl border border-(--glass-8) bg-(--bg-elevated) p-3 text-left">
          <label htmlFor="rag-import-url" className="mb-1.5 block text-xs font-medium text-(--text-secondary)">
            Source URL
          </label>
          <input
            id="rag-import-url"
            type="url"
            value={importUrl}
            onChange={(event) => setImportUrl(event.target.value)}
            placeholder="https://example.com/docs/page"
            className="w-full rounded-lg border border-(--glass-10) bg-(--bg-surface) px-3 py-2 text-xs text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none"
          />
          <p className="mt-2 text-xs text-(--text-tertiary)">
            Preview form only. Wire this URL importer to your own ingestion endpoint before launch.
          </p>
        </div>
      )}
    </div>
  );
}
