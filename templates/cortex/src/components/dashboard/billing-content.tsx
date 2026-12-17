import { CreditCard, Download, ArrowUpRight } from "lucide-react";
import { billingPlan, billingInvoices } from "@/lib/mock-data-extended";
import { Badge } from "@/components/ui/badge";

function UsageBar({ label, used, limit, unit }: { label: string; used: number; limit: number; unit: string }) {
  const pct = Math.min((used / limit) * 100, 100);
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-(--text-secondary)">{label}</span>
        <span className="text-xs font-mono text-(--text-primary)">
          {used.toLocaleString("en-US")} / {limit.toLocaleString("en-US")} {unit}
        </span>
      </div>
      <div className="h-2 bg-(--bg-elevated) rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${pct > 80 ? "bg-(--status-warning)" : "bg-(--brand-violet)"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function BillingContent() {
  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">Billing</h1>
        <p className="text-sm text-(--text-secondary) mt-1.5">
          Plan details, usage metrics, and invoice history.
        </p>
      </div>

      {/* Current Plan */}
      <div className="panel p-6 animate-fade-up">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <CreditCard className="w-5 h-5 text-(--brand-violet)" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-(--text-primary)">
                {billingPlan.name} Plan
              </h2>
              <p className="text-xs text-(--text-tertiary)">
                {billingPlan.price} / {billingPlan.period} &middot; Renews {billingPlan.renewal}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="flex items-center gap-1 text-xs text-(--brand-violet) hover:underline"
          >
            Upgrade <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid gap-4">
          <UsageBar
            label="Agent Slots"
            used={billingPlan.agentUsed}
            limit={billingPlan.agentSlots}
            unit="agents"
          />
          <UsageBar
            label="API Calls"
            used={billingPlan.apiCallsUsed}
            limit={billingPlan.apiCallsLimit}
            unit="calls"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 mt-5 pt-5 border-t border-(--border-default)">
          <div>
            <p className="text-xs text-(--text-tertiary)">Trace Retention</p>
            <p className="text-sm font-semibold text-(--text-primary) mt-0.5">{billingPlan.traceRetention}</p>
          </div>
          <div>
            <p className="text-xs text-(--text-tertiary)">Token Budget</p>
            <p className="text-sm font-semibold text-(--text-primary) mt-0.5">
              {billingPlan.tokenSpent} / {billingPlan.tokenBudget}
            </p>
          </div>
        </div>
      </div>

      {/* Invoice History */}
      <div className="panel overflow-hidden animate-fade-up" style={{ animationDelay: "150ms" }}>
        <div className="px-5 py-3 border-b border-(--border-default)">
          <h2 className="text-sm font-semibold text-(--text-primary)">Invoice History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-(--border-default)">
                <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Period</th>
                <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Amount</th>
                <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Status</th>
                <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Paid</th>
                <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)" />
              </tr>
            </thead>
            <tbody>
              {billingInvoices.map(({ id, period, amount, status, paidAt }, i) => (
                <tr
                  key={id}
                  className="border-b border-(--border-default) last:border-b-0 animate-fade-up"
                  style={{ animationDelay: `${200 + i * 70}ms` }}
                >
                  <td className="px-5 py-3 text-sm text-(--text-primary)">{period}</td>
                  <td className="px-5 py-3 text-sm font-mono text-(--text-primary)">{amount}</td>
                  <td className="px-5 py-3">
                    <Badge variant={status === "paid" ? "running" : "idle"}>
                      {status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-xs text-(--text-secondary)">{paidAt ?? "-"}</td>
                  <td className="px-5 py-3">
                    <button type="button" className="text-(--text-tertiary) hover:text-(--brand-violet) transition-colors" title="Download invoice">
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
