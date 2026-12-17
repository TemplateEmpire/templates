'use client';

/* "use client" remains because Recharts requires client-side rendering
   (gated by `useClientReady`). The Motion import previously used for
   variants+staggerChildren mount orchestration has been removed; the
   per-section stagger is driven by CSS `animate-fade-up` with inline
   `animationDelay`. */
import { useClientReady } from "@/hooks/use-client-ready";
import {
  DollarSign, TrendingUp, Clock,
  ShieldCheck, XCircle,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { cn } from '@/lib/utils';

/* ── Mock Data ──────────────────────────────────────────────────── */

const AR_AGING = [
  { bucket: '0-30 days', amount: 142000, fill: 'var(--color-chart-1, var(--viz-emerald))' },
  { bucket: '31-60 days', amount: 58000, fill: 'var(--color-chart-3, var(--viz-amber))' },
  { bucket: '61-90 days', amount: 24000, fill: 'var(--color-chart-4, var(--viz-orange))' },
  { bucket: '90+ days', amount: 12000, fill: 'var(--color-chart-5, var(--viz-red))' },
];

type ClaimStatus = 'Paid' | 'Pending' | 'Denied' | 'Appealed';

interface Claim {
  id: string;
  patient: string;
  serviceDate: string;
  amount: number;
  status: ClaimStatus;
  payer: string;
}

const RECENT_CLAIMS: Claim[] = [
  { id: 'CLM-4821', patient: 'Eleanor Hartman', serviceDate: '2025-01-28', amount: 485, status: 'Paid', payer: 'Aetna PPO' },
  { id: 'CLM-4822', patient: 'Marcus Webb', serviceDate: '2025-01-27', amount: 1250, status: 'Pending', payer: 'Blue Cross' },
  { id: 'CLM-4823', patient: 'Priya Nair', serviceDate: '2025-01-25', amount: 320, status: 'Paid', payer: 'United Health' },
  { id: 'CLM-4824', patient: 'David Kowalski', serviceDate: '2025-01-24', amount: 2100, status: 'Denied', payer: 'Cigna' },
  { id: 'CLM-4825', patient: 'Sofia Reyes', serviceDate: '2025-01-23', amount: 175, status: 'Paid', payer: 'Aetna PPO' },
  { id: 'CLM-4826', patient: 'Raymond Chu', serviceDate: '2025-01-22', amount: 890, status: 'Appealed', payer: 'Medicare' },
];

const STATUS_BADGE: Record<ClaimStatus, string> = {
  Paid: 'bg-[var(--vital-resp)] text-[var(--status-solid-foreground)]',
  Pending: 'bg-[var(--vital-weight)] text-[var(--status-solid-foreground)]',
  Denied: 'bg-destructive text-white dark:text-[var(--status-solid-foreground)]',
  Appealed: 'bg-[var(--vital-spo2)] text-[var(--status-solid-foreground)]',
};

const REVENUE_SUMMARY = [
  { label: 'Monthly Revenue', value: '$248,500' },
  { label: 'YTD Revenue', value: '$1,842,000' },
  { label: 'Outstanding Balance', value: '$236,000' },
];

/* ── Custom Tooltip ─────────────────────────────────────────────── */

function ArTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.[0]) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-foreground">{label}</p>
      <p className="text-sm font-bold text-foreground num">
        ${payload[0].value.toLocaleString("en-US")}
      </p>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────────── */

export default function BillingPage() {
  const chartReady = useClientReady();

  return (
    <DashboardShell title="Billing & Revenue">
      <div className="space-y-6">
        {/* KPI Row */}
        <div className="animate-fade-up grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Collections Rate"
            value="94.2%"
            icon={<DollarSign className="h-5 w-5" />}
            color="teal"
            trend={1.8}
            trendLabel="vs prior month"
          />
          <KpiCard
            title="Days in A/R"
            value={32}
            unit="days"
            icon={<Clock className="h-5 w-5" />}
            color="blue"
            trend={-3}
            trendLabel="vs prior month"
          />
          <KpiCard
            title="Clean Claim Rate"
            value="97.1%"
            icon={<ShieldCheck className="h-5 w-5" />}
            color="purple"
            trend={0.4}
            trendLabel="vs prior month"
          />
          <KpiCard
            title="Denial Rate"
            value="2.9%"
            icon={<XCircle className="h-5 w-5" />}
            color="amber"
            trend={-0.4}
            trendLabel="vs prior month"
          />
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Aging A/R Chart */}
          <div
            className="animate-fade-up rounded-xl border border-border bg-card p-5"
            style={{ animationDelay: '70ms' }}
          >
            <h2 className="text-sm font-semibold text-foreground mb-4">Aging Accounts Receivable</h2>
            <div className="h-56">
              {chartReady && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={AR_AGING} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
                  <XAxis
                    type="number"
                    tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
                    tick={{ fontSize: 11, fill: 'var(--muted-foreground, var(--viz-grey))' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="bucket"
                    type="category"
                    tick={{ fontSize: 11, fill: 'var(--muted-foreground, var(--viz-grey))' }}
                    axisLine={false}
                    tickLine={false}
                    width={80}
                  />
                  <Tooltip content={<ArTooltip />} cursor={{ fill: 'var(--muted, var(--scrim-white-04))' }} />
                  <Bar dataKey="amount" radius={[0, 6, 6, 0]} barSize={24}>
                    {AR_AGING.map((entry) => (
                      <Cell key={entry.bucket} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Revenue Summary */}
          <div
            className="animate-fade-up rounded-xl border border-border bg-card p-5"
            style={{ animationDelay: '140ms' }}
          >
            <h2 className="text-sm font-semibold text-foreground mb-4">Revenue Summary</h2>
            <ul className="space-y-4">
              {REVENUE_SUMMARY.map((item) => (
                <li key={item.label} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <span className="text-lg font-bold text-foreground font-mono num">{item.value}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 pt-4 border-t border-border">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <TrendingUp className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>Revenue up <span className="font-semibold text-foreground">12.4%</span> year-over-year</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Claims Table */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card"
          style={{ animationDelay: '210ms' }}
        >
          <div className="flex items-center justify-between p-5 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground">Recent Claims</h2>
            <span className="text-xs text-muted-foreground">{RECENT_CLAIMS.length} claims</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Patient</th>
                  <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Service Date</th>
                  <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide text-right">Amount</th>
                  <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                  <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Payer</th>
                  <th className="px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {RECENT_CLAIMS.map((claim) => (
                  <tr key={claim.id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-5 py-3 font-medium text-foreground whitespace-nowrap">{claim.patient}</td>
                    <td className="px-5 py-3 text-muted-foreground num whitespace-nowrap">{claim.serviceDate}</td>
                    <td className="px-5 py-3 text-foreground font-mono num text-right whitespace-nowrap">
                      ${claim.amount.toLocaleString("en-US")}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span className={cn(
                        'inline-flex px-2 py-0.5 rounded-full text-xs font-semibold',
                        STATUS_BADGE[claim.status]
                      )}>
                        {claim.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground whitespace-nowrap">{claim.payer}</td>
                    <td className="px-5 py-3 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button className="px-2 py-1 text-[11px] font-medium text-primary hover:bg-primary/10 rounded transition-colors">View</button>
                        <button className="px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted rounded transition-colors">Print</button>
                        {(claim.status === 'Denied' || claim.status === 'Appealed') && (
                          <button className="px-2 py-1 text-[11px] font-medium text-foreground hover:bg-muted rounded transition-colors">Re-submit</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
