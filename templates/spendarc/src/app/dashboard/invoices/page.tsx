"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Search, Send, Plus } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { INVOICES, type Invoice } from "@/lib/finance-data";
import { formatCurrency } from "@/lib/utils";

type SortField = "due" | "vendor" | "amount";
type SortDir = "asc" | "desc";

function sortInvoices(invs: Invoice[], field: SortField, dir: SortDir) {
  return [...invs].sort((a, b) => {
    let cmp = 0;
    if (field === "due") cmp = a.due.localeCompare(b.due);
    else if (field === "vendor") cmp = a.vendor.localeCompare(b.vendor);
    else if (field === "amount") cmp = a.amount - b.amount;
    return dir === "asc" ? cmp : -cmp;
  });
}

function SortIcon({ field, active, dir }: { field: SortField; active: SortField; dir: SortDir }) {
  if (field !== active) return <ChevronDown className="h-3 w-3 opacity-30" />;
  return dir === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />;
}

export default function InvoicesPage() {
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("due");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const filtered = INVOICES.filter(
    (inv) =>
      inv.vendor.toLowerCase().includes(search.toLowerCase()) ||
      inv.number.toLowerCase().includes(search.toLowerCase())
  );
  const sorted = sortInvoices(filtered, sortField, sortDir);

  const summary = {
    total: INVOICES.reduce((s, i) => s + i.amount, 0),
    overdue: INVOICES.filter((i) => i.status === "overdue").reduce((s, i) => s + i.amount, 0),
    pending: INVOICES.filter((i) => i.status === "pending").reduce((s, i) => s + i.amount, 0),
  };

  function toggleSort(field: SortField) {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("asc"); }
  }

  return (
    <DashboardShell>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Invoices</h1>
            <p className="text-sm text-muted-foreground">Track outstanding and paid invoices.</p>
          </div>
          <Button size="sm"><Plus className="mr-2 h-4 w-4" /> New invoice</Button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "Total AP", value: summary.total, color: "text-foreground" },
            { label: "Overdue", value: summary.overdue, color: "text-[var(--debit)]" },
            { label: "Awaiting approval", value: summary.pending, color: "text-[var(--pending)]" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="py-4">
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className={`num mt-1 text-xl font-bold ${s.color}`}>{formatCurrency(s.value)}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search vendor or invoice #..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{sorted.length} invoices</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {/* Desktop: table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    {(
                      [
                        { field: null, label: "Invoice #" },
                        { field: "vendor", label: "Vendor" },
                        { field: "due", label: "Due date" },
                        { field: null, label: "Status" },
                        { field: "amount", label: "Amount" },
                        { field: null, label: "Action" },
                      ] as { field: SortField | null; label: string }[]
                    ).map((col) => {
                      const isSorted = col.field && sortField === col.field;
                      const ariaSort = col.field
                        ? isSorted
                          ? sortDir === "asc" ? "ascending" : "descending"
                          : "none"
                        : undefined;
                      return (
                        <th
                          key={col.label}
                          scope="col"
                          aria-sort={ariaSort as React.AriaAttributes["aria-sort"]}
                          tabIndex={col.field ? 0 : undefined}
                          className={`px-4 py-3 text-left text-xs font-medium text-muted-foreground ${col.field ? "cursor-pointer select-none hover:text-foreground" : ""}`}
                          onClick={() => col.field && toggleSort(col.field)}
                          onKeyDown={(e) => {
                            if (col.field && (e.key === "Enter" || e.key === " ")) {
                              e.preventDefault();
                              toggleSort(col.field);
                            }
                          }}
                        >
                          <div className="flex items-center gap-1">
                            {col.label}
                            {col.field && (
                              <SortIcon field={col.field} active={sortField} dir={sortDir} />
                            )}
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((inv) => (
                    <tr key={inv.id} className="border-b border-border/50 transition-colors hover:bg-muted/20">
                      <td className="num px-4 py-3 font-mono text-xs text-muted-foreground">{inv.number}</td>
                      <td className="px-4 py-3 font-medium text-foreground">{inv.vendor}</td>
                      <td className={`num px-4 py-3 text-sm ${inv.status === "overdue" ? "text-[var(--debit)]" : "text-muted-foreground"}`}>
                        {inv.due}
                      </td>
                      <td className="px-4 py-3"><Badge variant={inv.status}>{inv.status}</Badge></td>
                      <td className="num px-4 py-3 font-semibold text-foreground">{formatCurrency(inv.amount)}</td>
                      <td className="px-4 py-3">
                        {inv.status !== "paid" && (
                          <button className="flex items-center gap-1 rounded-md bg-primary/10 px-3 py-2 text-xs font-medium text-primary hover:bg-primary/20 transition-colors">
                            <Send className="h-3 w-3" /> Pay
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile: card list */}
            <div className="md:hidden divide-y divide-border">
              {sorted.map((inv) => (
                <div key={inv.id} className="px-4 py-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground text-sm">{inv.vendor}</span>
                    <span className="num text-sm font-semibold text-foreground">{formatCurrency(inv.amount)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span className="num font-mono">{inv.number}</span>
                      <span>·</span>
                      <span className={inv.status === "overdue" ? "text-[var(--debit)]" : ""}>Due {inv.due}</span>
                    </div>
                    <Badge variant={inv.status}>{inv.status}</Badge>
                  </div>
                  {inv.status !== "paid" && (
                    <button className="flex items-center gap-1 rounded-md bg-primary/10 px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors w-full justify-center">
                      <Send className="h-3 w-3" /> Pay now
                    </button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
