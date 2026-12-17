"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { contextFiles } from "@/lib/mock-data";
import { FileText, Table2, Image, File } from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  pdf:   FileText,
  excel: Table2,
  image: Image,
  text:  File,
};

export function ContextViewer() {
  const [activeId, setActiveId] = useState(contextFiles[0].id);
  const active = contextFiles.find((f) => f.id === activeId) ?? contextFiles[0];
  const IconComponent = ICON_MAP[active.type] ?? File;

  return (
    <div className="panel flex flex-col lg:flex-row overflow-hidden min-h-[360px]">
      {/* File list */}
      <nav
        className="w-full lg:w-56 shrink-0 border-b lg:border-b-0 lg:border-r border-(--border-default)"
        aria-label="Context files"
      >
        <div className="px-3 py-2.5 border-b border-(--border-default)">
          <p className="text-xs font-mono font-semibold text-(--text-tertiary) uppercase tracking-widest">
            Files
          </p>
        </div>
        <ul>
          {contextFiles.map((file) => {
            const FileIcon = ICON_MAP[file.type] ?? File;
            return (
              <li key={file.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(file.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors ${
                    activeId === file.id
                      ? "bg-(--bg-elevated) text-(--text-primary)"
                      : "text-(--text-secondary) hover:bg-(--bg-surface) hover:text-(--text-primary)"
                  }`}
                  aria-current={activeId === file.id ? "true" : undefined}
                >
                  <FileIcon className="w-3.5 h-3.5 shrink-0 text-(--brand-violet)" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{file.name}</p>
                    <p className="text-[10px] font-mono text-(--text-tertiary) mt-0.5">{file.size}</p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Preview pane */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-4 py-2.5 border-b border-(--border-default) flex items-center gap-2">
          <IconComponent className="w-3.5 h-3.5 text-(--brand-violet)" aria-hidden="true" />
          <span className="text-xs font-mono text-(--text-secondary)">{active.name}</span>
          <span className="text-xs font-mono text-(--text-tertiary) ml-auto">{active.size}</span>
        </div>
        <div className="flex-1 p-4 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.pre
              key={active.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="mono text-xs text-(--text-secondary) whitespace-pre-wrap break-all leading-relaxed"
            >
              {active.preview}
            </motion.pre>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
