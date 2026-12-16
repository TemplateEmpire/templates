import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { COMPLIANCE_RECORDS, VEHICLES } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { ShieldCheck, AlertTriangle, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Compliance",
  description: "Track MOT, insurance, tachograph, and operator licence compliance across your fleet.",
};

export default function CompliancePage() {
  const expired = COMPLIANCE_RECORDS.filter((r) => r.status === "expired").length;
  const expiringSoon = COMPLIANCE_RECORDS.filter((r) => r.status === "expiring-soon").length;
  const valid = COMPLIANCE_RECORDS.filter((r) => r.status === "valid").length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-2xl)" }}>Compliance</h1>
          <p className="text-sm text-[var(--text-tertiary)] mt-0.5">{COMPLIANCE_RECORDS.length} documents tracked</p>
        </div>
        <div className="flex gap-2">
          {expired > 0 && <Badge variant="destructive" className="gap-1"><AlertTriangle className="size-3" aria-hidden="true" />{expired} Expired</Badge>}
          {expiringSoon > 0 && <Badge variant="warning" className="gap-1"><Clock className="size-3" aria-hidden="true" />{expiringSoon} Expiring Soon</Badge>}
          <Badge variant="success">{valid} Valid</Badge>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Documents", value: COMPLIANCE_RECORDS.length },
          { label: "Valid", value: valid, color: "text-[var(--stock-healthy)]" },
          { label: "Expiring Soon", value: expiringSoon, color: "text-[var(--stock-low)]" },
          { label: "Expired", value: expired, color: "text-[var(--stock-critical)]" },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
            <p className="text-xs text-[var(--text-tertiary)] mb-1">{label}</p>
            <p className={`font-bold ${color ?? "text-[var(--text-primary)]"}`} style={{ fontSize: "var(--fs-2xl)" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Compliance table */}
      <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center gap-2">
          <ShieldCheck className="size-4 text-[var(--accent-text)]" aria-hidden="true" />
          <h2 className="font-semibold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-sm)" }}>Compliance Documents</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="dense-table w-full">
            <thead>
              <tr className="border-b border-[var(--border-subtle)]">
                {["Vehicle", "Type", "Description", "Document Ref", "Expiry Date", "Status"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {COMPLIANCE_RECORDS.map((record) => {
                const vehicle = VEHICLES.find((v) => v.id === record.vehicleId);
                return (
                  <tr key={record.id} className={`hover:bg-[var(--bg-elevated)] transition-colors ${record.status === "expired" ? "bg-[var(--status-failed-bg)]/20" : ""}`}>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-primary)]">{vehicle?.identifier ?? record.vehicleId}</td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className="uppercase text-xs">{record.type}</Badge>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{record.description}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-tertiary)]">{record.documentRef}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-tertiary)] whitespace-nowrap">{formatDate(record.expiryDate)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={record.status === "valid" ? "success" : record.status === "expiring-soon" ? "warning" : "destructive"}>
                        {record.status}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
