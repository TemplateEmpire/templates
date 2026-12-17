/* DEMO_CONTENT
 * Casewold — Billing page.
 * Click any invoice row to view / edit. "New invoice" creates one.
 */
"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, DollarSign, TrendingUp, AlertCircle, CheckCircle2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InvoicePanel } from "@/components/dashboard/InvoicePanel";
import { AnimatedCounter } from "@/components/dashboard/AnimatedCounter";
import { BrandedAreaChart } from "@/components/dashboard/charts";
import { INVOICES, MATTERS } from "@/lib/dashboard-data";
import type { Invoice, InvoiceStatus } from "@/lib/dashboard-data";

const ALL_STATUSES: InvoiceStatus[] = ["Draft", "Sent", "Paid", "Overdue"];

const STATUS_STYLES: Record<InvoiceStatus, string> = {
  Draft: "bg-tint/5 text-muted-foreground border-tint/10",
  Sent: "[background:color-mix(in_srgb,var(--severity-info)_12%,transparent)] text-[var(--severity-info)] [border-color:color-mix(in_srgb,var(--severity-info)_25%,transparent)]",
  Paid: "[background:color-mix(in_srgb,var(--severity-success)_12%,transparent)] text-[var(--severity-success)] [border-color:color-mix(in_srgb,var(--severity-success)_25%,transparent)]",
  Overdue: "[background:color-mix(in_srgb,var(--severity-error)_12%,transparent)] text-[var(--severity-error)] [border-color:color-mix(in_srgb,var(--severity-error)_25%,transparent)]",
};

const STATUS_ICONS: Record<InvoiceStatus, typeof CheckCircle2> = {
  Draft: DollarSign,
  Sent: TrendingUp,
  Paid: CheckCircle2,
  Overdue: AlertCircle,
};

const MONTHLY_REVENUE = [
  { month: "Nov", amount: 18400 },
  { month: "Dec", amount: 22100 },
  { month: "Jan", amount: 31500 },
  { month: "Feb", amount: 28700 },
  { month: "Mar", amount: 35200 },
  { month: "Apr", amount: 33145 },
];

export default function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>(INVOICES);
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | "All">("All");
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const exportTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [selected, setSelected] = useState<Invoice | null>(null);

  useEffect(() => {
    return () => { if (exportTimerRef.current) clearTimeout(exportTimerRef.current); };
  }, []);

  const handleExport = (format: "LEDES" | "PDF") => {
    if (exportTimerRef.current) clearTimeout(exportTimerRef.current);
    setExportMsg(`${format} export ready. Check your downloads folder.`);
    exportTimerRef.current = setTimeout(() => setExportMsg(null), 3000);
  };

  const filtered = statusFilter === "All"
    ? invoices
    : invoices.filter((i) => i.status === statusFilter);

  const totalPaid = invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + i.amount, 0);
  const totalSent = invoices.filter((i) => i.status === "Sent").reduce((s, i) => s + i.amount, 0);
  const totalOverdue = invoices.filter((i) => i.status === "Overdue").reduce((s, i) => s + i.amount, 0);

  function openCreate() { setSelected(null); setPanelOpen(true); }
  function openEdit(inv: Invoice) { setSelected(inv); setPanelOpen(true); }
  function handleSave(updated: Invoice) {
    setInvoices((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  }
  function handleCreate(created: Invoice) {
    setInvoices((prev) => [created, ...prev]);
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Practice</p>
            <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>
            <p className="text-sm text-muted-foreground">{invoices.length} invoices total</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {exportMsg && (
              <span role="status" aria-live="polite" className="text-xs text-[var(--severity-success)] animate-in fade-in">{exportMsg}</span>
            )}
            <Button size="sm" variant="outline" onClick={() => handleExport("LEDES")}>
              <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Export LEDES
            </Button>
            <Button size="sm" variant="outline" onClick={() => handleExport("PDF")}>
              <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Export PDF
            </Button>
            <Button size="sm" onClick={openCreate}>
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              New invoice
            </Button>
          </div>
        </header>

        {/* KPI row */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Collected (all time)", value: totalPaid, icon: CheckCircle2, color: "text-[var(--severity-success)]" },
            { label: "Outstanding", value: totalSent, icon: TrendingUp, color: "text-[var(--severity-info)]" },
            { label: "Overdue", value: totalOverdue, icon: AlertCircle, color: "text-[var(--severity-error)]" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
                <Icon className={`h-4 w-4 ${color}`} aria-hidden="true" />
              </div>
              <p className={`text-2xl font-semibold tabular-nums ${color}`}>
                <AnimatedCounter value={value} prefix="$" />
              </p>
            </div>
          ))}
        </div>

        {/* Revenue chart — Recharts area chart with brand gradient */}
        <section aria-labelledby="revenue-heading" className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 id="revenue-heading" className="text-sm font-semibold">Monthly Revenue</h2>
            <span className="text-xs text-muted-foreground">Last 6 months</span>
          </div>
          <BrandedAreaChart
            data={MONTHLY_REVENUE}
            xKey="month"
            yKey="amount"
            height={220}
            yFormat={(n) => `$${Math.round(n / 1000)}k`}
            valuePrefix="$"
          />
        </section>

        {/* Invoice table */}
        <section aria-labelledby="invoices-heading">
          <div className="flex items-center justify-between mb-3">
            <h2 id="invoices-heading" className="text-sm font-semibold">Invoices</h2>
            <div className="flex gap-1.5">
              {(["All", ...ALL_STATUSES] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  aria-pressed={statusFilter === s}
                  className={`rounded-full border px-3 py-1 min-h-6 text-xs font-medium transition-colors ${
                    statusFilter === s
                      ? "border-(--brand-accent)/40 bg-(--brand-accent)/12 text-(--brand-accent-text)"
                      : "border-tint/10 bg-transparent text-muted-foreground hover:border-tint/20"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile: stacked card list */}
          <div className="sm:hidden rounded-xl border border-(--border-subtle) bg-(--bg-elevated) divide-y divide-(--border-subtle)">
            {filtered.map((inv) => {
              const Icon = STATUS_ICONS[inv.status];
              return (
                <button
                  type="button"
                  key={inv.id}
                  onClick={() => openEdit(inv)}
                  className="flex w-full cursor-pointer flex-col gap-1.5 px-4 py-3 text-left transition-colors hover:bg-tint/3 focus-visible:outline-none focus-visible:bg-tint/3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-(--text-secondary)">{inv.number.replace("INV-2026-", "#")}</p>
                      <p className="truncate text-sm font-medium text-(--text-primary)">{inv.matterName}</p>
                      <p className="truncate text-xs text-muted-foreground">{inv.client}</p>
                    </div>
                    <span className={`shrink-0 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[inv.status]}`}>
                      <Icon className="h-2.5 w-2.5" aria-hidden="true" />
                      {inv.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span>Issued {inv.issued.replace(", 2026", "")} · Due {inv.due.replace(", 2026", "")}</span>
                    <span className="shrink-0 font-semibold text-(--text-primary) tabular-nums">${inv.amount.toLocaleString("en-US")}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Desktop: table */}
          <div className="hidden sm:block rounded-xl border border-(--border-subtle) bg-(--bg-elevated) overflow-x-auto">
            <table className="w-full min-w-[720px] table-fixed">
              <colgroup>
                <col className="w-[16.67%]" />
                <col className="w-[25%]" />
                <col className="w-[16.67%]" />
                <col className="w-[16.67%]" />
                <col className="w-[8.33%]" />
                <col className="w-[8.33%]" />
                <col className="w-[8.33%]" />
              </colgroup>
              <thead>
                <tr className="bg-tint/3 text-[10px] uppercase tracking-widest text-muted-foreground">
                  <th scope="col" className="px-5 py-2.5 text-left font-medium">Invoice</th>
                  <th scope="col" className="px-5 py-2.5 text-left font-medium">Matter</th>
                  <th scope="col" className="px-5 py-2.5 text-left font-medium">Client</th>
                  <th scope="col" className="px-5 py-2.5 text-left font-medium">Issued</th>
                  <th scope="col" className="px-5 py-2.5 text-left font-medium">Due</th>
                  <th scope="col" className="px-5 py-2.5 text-right font-medium">Amount</th>
                  <th scope="col" className="px-5 py-2.5 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv) => {
                  const Icon = STATUS_ICONS[inv.status];
                  return (
                    <tr
                      key={inv.id}
                      onClick={() => openEdit(inv)}
                      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openEdit(inv); } }}
                      tabIndex={0}
                      className="cursor-pointer border-t border-(--border-subtle) hover:bg-tint/3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--brand-accent)"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs text-(--text-secondary)">{inv.number.replace("INV-2026-", "#")}</td>
                      <td className="px-5 py-3.5 text-xs text-(--text-primary) truncate max-w-0">{inv.matterName}</td>
                      <td className="px-5 py-3.5 text-xs text-muted-foreground truncate max-w-0">{inv.client}</td>
                      <td className="px-5 py-3.5 text-xs text-muted-foreground whitespace-nowrap">{inv.issued.replace(", 2026", "")}</td>
                      <td className="px-5 py-3.5 text-xs text-muted-foreground whitespace-nowrap">{inv.due.replace(", 2026", "")}</td>
                      <td className="px-5 py-3.5 text-right text-xs font-semibold text-(--text-primary)">${inv.amount.toLocaleString("en-US")}</td>
                      <td className="px-5 py-3.5 text-right">
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[inv.status]}`}>
                          <Icon className="h-2.5 w-2.5" aria-hidden="true" />
                          {inv.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <InvoicePanel
        key={panelOpen ? (selected?.id ?? "create") : "closed"}
        invoice={selected}
        matters={MATTERS}
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        onSave={handleSave}
        onCreate={handleCreate}
      />
    </>
  );
}
