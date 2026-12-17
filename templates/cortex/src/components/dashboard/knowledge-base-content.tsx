import { Database, RefreshCw, AlertCircle, CheckCircle, Upload, Search } from "lucide-react";
import { knowledgeBases } from "@/lib/mock-data-extended";
import { Badge } from "@/components/ui/badge";

const STATUS_CONFIG = {
  synced: { Icon: CheckCircle, color: "text-(--status-running)", badge: "running" as const },
  syncing: { Icon: RefreshCw, color: "text-(--brand-violet)", badge: "running" as const },
  error: { Icon: AlertCircle, color: "text-(--status-error)", badge: "idle" as const },
};

export function KnowledgeBaseContent() {
  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">Knowledge Base</h1>
          <p className="text-sm text-(--text-secondary) mt-1.5">
            RAG document stores and vector embeddings for agent retrieval.
          </p>
        </div>
        <button
          type="button"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-(--brand-violet) text-(--bg-deep) text-xs font-semibold hover:opacity-90 transition-opacity"
        >
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          New collection
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-(--text-tertiary)" aria-hidden="true" />
        <input
          type="text"
          aria-label="Search knowledge bases"
          placeholder="Search knowledge bases..."
          className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-(--bg-surface) border border-(--border-default) text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus:border-(--brand-violet)"
        />
      </div>

      {/* KB Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {knowledgeBases.map(({ id, name, documents, totalChunks, embeddingModel, lastSynced, sizeGb, status }, i) => {
          const cfg = STATUS_CONFIG[status];
          return (
            <div
              key={id}
              className="panel p-5 animate-fade-up"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <Database className="w-4 h-4 text-(--brand-violet)" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-(--text-primary)">{name}</h3>
                </div>
                <Badge variant={cfg.badge}>
                  <cfg.Icon className={`w-3 h-3 mr-1 ${cfg.color}`} aria-hidden="true" />
                  {status === "syncing" ? "Syncing" : status === "error" ? "Error" : "Synced"}
                </Badge>
              </div>

              <div className="grid grid-cols-4 gap-3 mb-3">
                <div>
                  <p className="text-sm font-bold text-(--text-primary)">{documents.toLocaleString("en-US")}</p>
                  <p className="text-[10px] text-(--text-tertiary)">Documents</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-(--text-primary)">{totalChunks.toLocaleString("en-US")}</p>
                  <p className="text-[10px] text-(--text-tertiary)">Chunks</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-(--text-primary)">{sizeGb} GB</p>
                  <p className="text-[10px] text-(--text-tertiary)">Size</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-(--text-primary)">{lastSynced}</p>
                  <p className="text-[10px] text-(--text-tertiary)">Last sync</p>
                </div>
              </div>

              <div className="pt-3 border-t border-(--border-default) flex items-center justify-between">
                <span className="text-[10px] font-mono text-(--text-tertiary)">{embeddingModel}</span>
                <button type="button" className="text-[10px] text-(--brand-violet) hover:underline">
                  Manage
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
