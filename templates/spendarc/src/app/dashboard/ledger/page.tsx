"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Search } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { TRANSACTIONS, type Transaction } from "@/lib/finance-data";
import { formatCurrency } from "@/lib/utils";

type SortField = "date" | "merchant" | "amount";
type SortDir = "asc" | "desc";

function sortTx(txs: Transaction[], field: SortField, dir: SortDir) {
  return [...txs].sort((a, b) => {
    let cmp = 0;
    if (field === "date") cmp = a.date.localeCompare(b.date);
    else if (field === "merchant") cmp = a.merchant.localeCompare(b.merchant);
    else if (field === "amount") cmp = a.amount - b.amount;
    return dir === "asc" ? cmp : -cmp;
  });
}

function SortIcon({ field, active, dir }: { field: SortField; active: SortField; dir: SortDir }) {
  if (field !== active) return <ChevronDown className="h-3 w-3 opacity-30" />;
  return dir === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />;
}

export default function LedgerPage() {
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = TRANSACTIONS.filter(
    (tx) =>
      tx.merchant.toLowerCase().includes(search.toLowerCase()) ||
      tx.category.toLowerCase().includes(search.toLowerCase())
  );
  const sorted = sortTx(filtered, sortField, sortDir);

  function toggleSort(field: SortField) {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("desc"); }
  }

  const withBalance = sorted.reduce((acc, tx) => {
    const prev = acc.length > 0 ? (acc[acc.length - 1]?.balance ?? 0) : 52_400;
    const balance = tx.type === "credit" ? prev + tx.amount : prev - tx.amount;
    return [...acc, { ...tx, balance }];
  }, [] as Array<typeof sorted[0] & { balance: number }>);

  return (
    <DashboardShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Ledger</h1>
          <p className="text-sm text-muted-foreground">Full transaction history with running balance.</p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search merchant or category…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{sorted.length} transactions</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {/* Desktop: table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    {(
                      [
                        { field: "date", label: "Date" },
                        { field: "merchant", label: "Merchant" },
                        { field: null, label: "Category" },
                        { field: null, label: "Status" },
                        { field: "amount", label: "Amount" },
                        { field: null, label: "Balance" },
                      ] as { field: SortField | null; label: string }[]
                    ).map((col) => (
                      <th
                        key={col.label}
                        className={`px-4 py-3 text-left text-xs font-medium text-muted-foreground ${col.field ? "cursor-pointer select-none hover:text-foreground" : ""}`}
                        onClick={() => col.field && toggleSort(col.field)}
                      >
                        <div className="flex items-center gap-1">
                          {col.label}
                          {col.field && (
                            <SortIcon field={col.field} active={sortField} dir={sortDir} />
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {withBalance.map((tx) => (
                    <React.Fragment key={tx.id}>
                      <tr
                        className="cursor-pointer border-b border-border/50 transition-colors hover:bg-muted/30"
                        onClick={() => setExpandedId(expandedId === tx.id ? null : tx.id)}
                      >
                        <td className="num px-4 py-3 text-muted-foreground">{tx.date}</td>
                        <td className="px-4 py-3 font-medium text-foreground">{tx.merchant}</td>
                        <td className="px-4 py-3 text-muted-foreground">{tx.category}</td>
                        <td className="px-4 py-3">
                          <Badge variant={tx.status}>{tx.status}</Badge>
                        </td>
                        <td className={`num px-4 py-3 font-semibold ${tx.type === "credit" ? "text-[var(--credit)]" : "text-foreground"}`}>
                          {tx.type === "credit" ? "+" : "-"}{formatCurrency(tx.amount)}
                        </td>
                        <td className="num px-4 py-3 text-muted-foreground">
                          {formatCurrency(tx.balance)}
                        </td>
                      </tr>
                      {expandedId === tx.id && (
                        <tr key={`${tx.id}-detail`} className="animate-fade-in">
                          <td colSpan={6} className="bg-muted/20 px-6 py-4">
                            <div className="grid grid-cols-3 gap-4 text-xs">
                              <div>
                                <span className="text-muted-foreground">Card</span>
                                <p className="mt-0.5 num font-medium text-foreground">{tx.card}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Transaction ID</span>
                                <p className="mt-0.5 num font-medium text-foreground">{tx.id}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Type</span>
                                <p className="mt-0.5 font-medium text-foreground capitalize">{tx.type}</p>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile: card list */}
            <div className="md:hidden divide-y divide-border">
              {withBalance.map((tx) => (
                <div key={tx.id} className="px-4 py-3 space-y-2"
                  onClick={() => setExpandedId(expandedId === tx.id ? null : tx.id)}>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground text-sm">{tx.merchant}</span>
                    <span className={`num text-sm font-semibold ${tx.type === "credit" ? "text-[var(--credit)]" : "text-foreground"}`}>
                      {tx.type === "credit" ? "+" : "-"}{formatCurrency(tx.amount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <span className="num">{tx.date}</span>
                      <span>·</span>
                      <span>{tx.category}</span>
                    </div>
                    <Badge variant={tx.status}>{tx.status}</Badge>
                  </div>
                  {expandedId === tx.id && (
                    <div className="animate-fade-in grid grid-cols-2 gap-3 pt-2 border-t border-border/50 text-xs">
                      <div>
                        <span className="text-muted-foreground">Card</span>
                        <p className="num font-medium text-foreground">{tx.card}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Balance</span>
                        <p className="num font-medium text-foreground">{formatCurrency(tx.balance)}</p>
                      </div>
                      <div className="col-span-2">
                        <span className="text-muted-foreground">ID</span>
                        <p className="num font-medium text-foreground">{tx.id}</p>
                      </div>
                    </div>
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
