import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { HEADCOUNT, payrollRuns } from "@/lib/mock-data";

export const metadata: Metadata = { title: "Payroll" };

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(amount);
}

const STATUS_BADGE: Record<string, "active" | "pending" | "default"> = {
  completed: "active",
  processing: "pending",
  upcoming: "default",
};

export default function PayrollPage() {
  const totalGrossYTD = payrollRuns
    .filter((r) => r.status === "completed")
    .reduce((sum, r) => sum + r.totalGross, 0);
  const totalNetYTD = payrollRuns
    .filter((r) => r.status === "completed")
    .reduce((sum, r) => sum + r.totalNet, 0);

  return (
    <div className="p-6 max-w-5xl">
      <div className="mb-8">
        <h1
          className="font-bold text-(--text-primary)"
          style={{ fontSize: "var(--step-3)" }}
        >
          Payroll Overview
        </h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Track payroll runs, totals, and upcoming pay dates.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-8">
        <div className="panel p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-1">
            YTD Gross Payroll
          </p>
          <p className="text-2xl font-bold text-(--text-primary)">
            {formatCurrency(totalGrossYTD)}
          </p>
        </div>
        <div className="panel p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-1">
            YTD Net Payroll
          </p>
          <p className="text-2xl font-bold text-(--text-primary)">
            {formatCurrency(totalNetYTD)}
          </p>
        </div>
        <div className="panel p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-1">
            Active Employees
          </p>
          <p className="text-2xl font-bold text-(--text-primary)">{HEADCOUNT}</p>
        </div>
      </div>

      {/* Payroll runs table */}
      <section className="panel overflow-hidden" aria-labelledby="runs-heading">
        <div className="px-5 py-4 border-b border-(--border-default)">
          <h2 id="runs-heading" className="text-sm font-semibold text-(--text-primary)">
            Payroll Runs
          </h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-(--border-default) bg-(--bg-elevated)">
              <th className="text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">
                Period
              </th>
              <th className="text-left px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">
                Status
              </th>
              <th className="text-right px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">
                Gross
              </th>
              <th className="text-right px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">
                Net
              </th>
              <th className="text-right px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">
                Employees
              </th>
            </tr>
          </thead>
          <tbody>
            {payrollRuns.map((run) => (
              <tr
                key={run.id}
                className="border-b border-(--border-default) hover:bg-(--bg-elevated) transition-colors"
              >
                <td className="px-5 py-3 font-medium text-(--text-primary)">
                  {run.period}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={STATUS_BADGE[run.status]} className="capitalize">
                    {run.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right text-(--text-secondary)">
                  {run.status === "upcoming" ? "--" : formatCurrency(run.totalGross)}
                </td>
                <td className="px-4 py-3 text-right text-(--text-secondary)">
                  {run.status === "upcoming" ? "--" : formatCurrency(run.totalNet)}
                </td>
                <td className="px-5 py-3 text-right text-(--text-secondary)">
                  {run.employeeCount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
