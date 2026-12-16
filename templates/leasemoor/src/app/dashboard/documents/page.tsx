import type { Metadata } from "next";
import { Upload, FileText, FolderOpen } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PROPERTY_DOCUMENTS } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Document Management",
  description: "Store and manage property documents, leases, and records.",
};

const TYPE_LABELS: Record<string, string> = {
  lease: "Lease",
  inspection: "Inspection",
  insurance: "Insurance",
  tax: "Tax",
  receipt: "Receipt",
  notice: "Notice",
};

const TYPE_COLORS: Record<string, string> = {
  lease: "var(--brand-accent-text)",
  inspection: "var(--chart-2-text)",
  insurance: "var(--status-active)",
  tax: "var(--status-pending)",
  receipt: "var(--text-secondary)",
  notice: "var(--status-danger)",
};

export default function DocumentsPage() {
  return (
    <DashboardShell
      heading="Document Management"
      description={`${PROPERTY_DOCUMENTS.length} documents stored`}
      actions={
        <Button size="sm">
          <Upload size={14} aria-hidden="true" />
          Upload
        </Button>
      }
    >
      {/* Type filters */}
      <div className="flex gap-2 flex-wrap mb-6">
        {["All", ...Object.values(TYPE_LABELS)].map((t, i) => (
          <button
            key={t}
            type="button"
            aria-pressed={i === 0}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors"
            style={{
              background: i === 0 ? "var(--brand-accent-subtle)" : "var(--bg-surface)",
              borderColor: i === 0 ? "var(--brand-accent)" : "var(--scrim-white-08)",
              color: i === 0 ? "var(--brand-accent-text)" : "var(--text-secondary)",
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Document list */}
      <section
        aria-label="Document list"
        className="rounded-2xl border overflow-hidden"
        style={{ borderColor: "var(--scrim-white-08)" }}
      >
        {PROPERTY_DOCUMENTS.map((doc, i) => (
          <div
            key={doc.id}
            className="flex items-center gap-4 px-5 py-4"
            style={{
              background: i % 2 === 0 ? "var(--bg-surface)" : "var(--bg-elevated)",
              borderTop: i > 0 ? "1px solid var(--scrim-white-06)" : undefined,
            }}
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl shrink-0"
              style={{ background: "var(--brand-accent-subtle)" }}
            >
              <FileText size={18} style={{ color: TYPE_COLORS[doc.type] }} aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                  {doc.name}
                </p>
                <Badge variant="outline" className="text-xs shrink-0">{TYPE_LABELS[doc.type]}</Badge>
              </div>
              <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>
                {doc.propertyAddress} &middot; {doc.fileSize} &middot; Uploaded {doc.uploadDate} by {doc.uploadedBy}
              </p>
            </div>
            <Button size="sm" variant="outline" className="shrink-0">
              <FolderOpen size={14} aria-hidden="true" />
              View
            </Button>
          </div>
        ))}
      </section>
    </DashboardShell>
  );
}
