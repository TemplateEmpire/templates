"use client";

import { useState } from "react";
import { motion, Reorder } from "motion/react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EXPENSES, type Expense } from "@/lib/finance-data";
import { useMotionSafe } from "@/lib/motion";

type ExpenseStatus = Expense["status"];
import { formatCurrency } from "@/lib/utils";

const COLUMNS: { status: ExpenseStatus; label: string; color: string }[] = [
  { status: "pending", label: "Pending", color: "text-[var(--pending)]" },
  { status: "approved", label: "Approved", color: "text-[var(--credit)]" },
  { status: "rejected", label: "Rejected", color: "text-[var(--debit)]" },
];

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>(EXPENSES);
  const rm = !useMotionSafe();

  const byStatus = (s: ExpenseStatus) => expenses.filter((e) => e.status === s);

  function move(id: string, to: ExpenseStatus) {
    setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, status: to } : e)));
  }

  return (
    <DashboardShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Expenses</h1>
          <p className="text-sm text-muted-foreground">
            Drag cards across columns to approve or reject. Click actions to move.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.status} className="flex flex-col gap-3">
              {/* Column header */}
              <div className="flex items-center justify-between">
                <h2 className={`text-sm font-semibold ${col.color}`}>{col.label}</h2>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {byStatus(col.status).length}
                </span>
              </div>

              {/* Cards */}
              {rm ? (
                <div className="space-y-3">
                  {byStatus(col.status).map((expense) => (
                    <ExpenseCard key={expense.id} expense={expense} onMove={move} />
                  ))}
                </div>
              ) : (
                <Reorder.Group
                  axis="y"
                  values={byStatus(col.status)}
                  onReorder={(items) =>
                    setExpenses((prev) => {
                      const other = prev.filter((e) => e.status !== col.status);
                      return [...other, ...items];
                    })
                  }
                  className="space-y-3"
                >
                  {byStatus(col.status).map((expense) => (
                    <Reorder.Item key={expense.id} value={expense} className="cursor-grab active:cursor-grabbing">
                      <ExpenseCard expense={expense} onMove={move} />
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              )}

              {byStatus(col.status).length === 0 && (
                <div className="rounded-lg border-2 border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                  No {col.label.toLowerCase()} expenses
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}

function ExpenseCard({
  expense,
  onMove,
}: {
  expense: Expense;
  onMove: (id: string, to: ExpenseStatus) => void;
}) {
  return (
    <motion.div layout>
      <Card className="select-none">
        <CardHeader className="pb-2 pt-3">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-sm font-semibold leading-tight text-foreground">
              {expense.merchant}
            </CardTitle>
            <Badge variant={expense.status}>{expense.status}</Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            {expense.category} · {expense.employee}
          </p>
        </CardHeader>
        <CardContent className="pb-3">
          <div className="flex items-center justify-between">
            <span className="num text-lg font-bold text-foreground">
              {formatCurrency(expense.amount)}
            </span>
            <span className="num text-xs text-muted-foreground">{expense.date}</span>
          </div>
          {expense.status === "pending" && (
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => onMove(expense.id, "approved")}
                className="flex-1 rounded-md bg-[color-mix(in_srgb,var(--credit)_15%,transparent)] py-1 text-xs font-medium text-[var(--credit)] hover:bg-[color-mix(in_srgb,var(--credit)_25%,transparent)] transition-colors"
              >
                Approve
              </button>
              <button
                onClick={() => onMove(expense.id, "rejected")}
                className="flex-1 rounded-md bg-[color-mix(in_srgb,var(--debit)_15%,transparent)] py-1 text-xs font-medium text-[var(--debit)] hover:bg-[color-mix(in_srgb,var(--debit)_25%,transparent)] transition-colors"
              >
                Reject
              </button>
            </div>
          )}
          {expense.status !== "pending" && (
            <button
              onClick={() => onMove(expense.id, "pending")}
              className="mt-2 w-full rounded-md bg-muted py-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Move back to pending
            </button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
