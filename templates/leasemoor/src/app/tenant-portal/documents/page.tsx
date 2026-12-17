import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText, Download } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "My Documents",
  description: "Access your lease, inspection reports, and receipts.",
  alternates: { canonical: "/tenant-portal/documents/" },
};

const MY_DOCUMENTS = [
  { id: "td-001", name: "Lease Agreement", type: "lease", date: "Mar 1, 2024", size: "2.4 MB" },
  { id: "td-002", name: "Move-In Inspection Report", type: "inspection", date: "Mar 1, 2024", size: "4.8 MB" },
  { id: "td-003", name: "Pet Addendum", type: "lease", date: "Mar 1, 2024", size: "340 KB" },
  { id: "td-004", name: "Parking Assignment", type: "notice", date: "Mar 5, 2024", size: "85 KB" },
  { id: "td-005", name: "Rent Payment Receipt: January", type: "receipt", date: "Jan 1, 2025", size: "45 KB" },
  { id: "td-006", name: "Maintenance Receipt: Water Heater", type: "receipt", date: "Jan 24, 2025", size: "120 KB" },
];

export default function TenantDocumentsPage() {
  return (
    <DashboardShell
      heading="My Documents"
      description={`${MY_DOCUMENTS.length} documents available`}
      actions={
        <Link href="/tenant-portal/">
          <Button size="sm" variant="outline">
            <ArrowLeft size={14} aria-hidden="true" />
            Portal
          </Button>
        </Link>
      }
    >
      <section
        aria-label="Document list"
        className="rounded-2xl border overflow-hidden"
        style={{ borderColor: "var(--scrim-white-08)" }}
      >
        {MY_DOCUMENTS.map((doc, i) => (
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
              <FileText size={18} style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                  {doc.name}
                </p>
                <Badge variant="outline" className="text-xs shrink-0 capitalize">{doc.type}</Badge>
              </div>
              <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>
                {doc.size} &middot; Uploaded {doc.date}
              </p>
            </div>
            <Button size="sm" variant="outline" className="shrink-0">
              <Download size={14} aria-hidden="true" />
              Download
            </Button>
          </div>
        ))}
      </section>
    </DashboardShell>
  );
}
