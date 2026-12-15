'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip,
} from 'recharts';
import type { Payload } from 'recharts/types/component/DefaultTooltipContent';
import { Heart, Activity, Droplets, Weight, CheckCircle, AlertCircle, TrendingUp, ChevronDown } from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { MOCK_VITALS, MOCK_LAB_RESULTS, type LabStatus } from '@/lib/mock-data';
import { useClientReady } from '@/hooks/use-client-ready';
import { cn } from '@/lib/utils';

type MetricKey = 'heartRate' | 'systolic' | 'spo2' | 'weight';

const METRICS: { key: MetricKey; label: string; cssVar: string; unit: string; yMin: number; yMax: number }[] = [
  { key: 'heartRate', label: 'HR',     cssVar: '--vital-hr',     unit: 'bpm',  yMin: 55,  yMax: 95  },
  { key: 'systolic',  label: 'BP',     cssVar: '--vital-bp',     unit: 'mmHg', yMin: 100, yMax: 160 },
  { key: 'spo2',      label: 'SpO2',   cssVar: '--vital-spo2',   unit: '%',    yMin: 94,  yMax: 101 },
  { key: 'weight',    label: 'Weight',  cssVar: '--vital-weight', unit: 'kg',   yMin: 70,  yMax: 77  },
];

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function getMonth(dateStr: string): string {
  const parts = dateStr.split('-');
  const m = parseInt(parts[1] ?? '1', 10) - 1;
  return MONTHS[m] ?? '';
}

const LAB_STATUS_CONFIG: Record<LabStatus, { badge: string; icon: React.ElementType; label: string }> = {
  normal:   { badge: 'badge-normal',   icon: CheckCircle,   label: 'Normal'   },
  high:     { badge: 'badge-warning',  icon: TrendingUp,    label: 'High'     },
  low:      { badge: 'badge-warning',  icon: ChevronDown,   label: 'Low'      },
  critical: { badge: 'badge-critical', icon: AlertCircle,   label: 'Critical' },
};

/* ── Lab plain-language descriptions ──────────────────────────────── */
const LAB_DESCRIPTIONS: Record<string, string> = {
  'HbA1c': 'Above target: indicates average blood sugar over 3 months needs improvement',
  'Fasting Glucose': 'Slightly elevated: pre-diabetic range, monitor closely',
  'LDL Cholesterol': 'Optimal: well within heart-healthy range',
  'HDL Cholesterol': 'Normal: adequate protective cholesterol',
  'Creatinine': 'Within normal range: kidney function is healthy',
  'eGFR': 'Normal: kidneys are filtering properly',
  'Microalbumin/Creatinine Ratio': 'Normal: no kidney protein leakage detected',
  'TSH': 'Elevated: may indicate underactive thyroid, follow up recommended',
};

/* ── Range bar helpers ────────────────────────────────────────────── */
interface RangeBarProps {
  value: number;
  min: number;
  max: number;
  status: LabStatus;
}

/** Parse a numeric range from the reference range string, returning [min, max].
 *  Handles formats like "70–99", "0.7–1.2", "< 100", "> 40", "< 5.7", "< 30". */
function parseRange(ref: string): { min: number; max: number } | null {
  // Range with dash/en-dash: "70–99", "0.7–1.2"
  const dashMatch = ref.match(/([\d.]+)\s*[–\-]\s*([\d.]+)/);
  if (dashMatch) return { min: parseFloat(dashMatch[1]!), max: parseFloat(dashMatch[2]!) };
  // Less than: "< 100", "< 5.7"
  const ltMatch = ref.match(/<\s*([\d.]+)/);
  if (ltMatch) return { min: 0, max: parseFloat(ltMatch[1]!) };
  // Greater than: "> 40"
  const gtMatch = ref.match(/>\s*([\d.]+)/);
  if (gtMatch) return { min: parseFloat(gtMatch[1]!), max: parseFloat(gtMatch[1]!) * 2.5 };
  return null;
}

function getRangeBarColor(status: LabStatus): string {
  switch (status) {
    case 'normal': return 'bg-[color:var(--status-normal)]';
    case 'high': return 'bg-[color:var(--status-warning)]';
    case 'low': return 'bg-[color:var(--status-warning)]';
    case 'critical': return 'bg-[color:var(--status-critical)]';
  }
}

function LabRangeBar({ value, min, max, status }: RangeBarProps) {
  const range = max - min;
  // Extend display range to 20% beyond each side so edge values are visible
  const displayMin = min - range * 0.2;
  const displayMax = max + range * 0.2;
  const displayRange = displayMax - displayMin;
  const pct = Math.max(0, Math.min(100, ((value - displayMin) / displayRange) * 100));

  return (
    <div className="relative w-full h-1.5 rounded-full bg-muted mt-1.5">
      {/* Normal zone indicator */}
      <div
        className="absolute inset-y-0 bg-severity-success/15 rounded-full"
        style={{
          left: `${((min - displayMin) / displayRange) * 100}%`,
          width: `${(range / displayRange) * 100}%`,
        }}
      />
      {/* Value marker dot */}
      <div
        className={cn('absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full ring-2 ring-card shadow-sm', getRangeBarColor(status))}
        style={{ left: `calc(${pct}% - 5px)` }}
      />
    </div>
  );
}

/* Recharts data: add a 'month' label for the XAxis */
const chartData = MOCK_VITALS.map((v) => ({
  ...v,
  month: getMonth(v.date),
}));

const ALL_SORTED_LABS = [...MOCK_LAB_RESULTS].sort((a, b) => b.date.localeCompare(a.date));
const LABS_PER_PAGE = 6;

/* ── Custom Tooltip ─────────────────────────────────────────────── */
interface VitalTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<Payload<number, string>>;
  label?: string;
}

function VitalTooltip({ active, payload, label }: VitalTooltipProps) {
  if (!active || !payload?.[0]) return null;
  const { value, name } = payload[0];
  const metric = METRICS.find((m) => m.key === name);
  return (
    <div
      style={{
        backgroundColor: 'var(--popover)',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: 'var(--border)',
        borderRadius: 8,
        fontSize: 12,
        padding: '6px 10px',
      }}
    >
      <p className="text-muted-foreground mb-0.5">{label}</p>
      <p className="font-semibold text-foreground">
        {typeof value === 'number' ? value.toFixed(metric?.key === 'weight' ? 1 : 0) : value}{' '}
        <span className="text-muted-foreground font-normal">{metric?.unit}</span>
      </p>
    </div>
  );
}

type LabSortKey = 'date' | 'test' | 'status';
type LabFilter = 'all' | 'normal' | 'high' | 'low' | 'critical';

const STATUS_PRIORITY: Record<string, number> = { critical: 0, high: 1, low: 2, normal: 3 };

export default function HealthMetricsPage() {
  const [activeMetric, setActiveMetric] = useState<MetricKey>('heartRate');
  const [labPage, setLabPage] = useState(0);
  const [labSort, setLabSort] = useState<LabSortKey>('date');
  const [labFilter, setLabFilter] = useState<LabFilter>('all');
  const prefersReducedMotion = !useMotionSafe();
  const chartReady = useClientReady();

  const filteredLabs = labFilter === 'all'
    ? ALL_SORTED_LABS
    : ALL_SORTED_LABS.filter((l) => l.status === labFilter);

  const sortedFilteredLabs = [...filteredLabs].sort((a, b) => {
    if (labSort === 'date') return b.date.localeCompare(a.date);
    if (labSort === 'test') return a.test.localeCompare(b.test);
    return (STATUS_PRIORITY[a.status] ?? 9) - (STATUS_PRIORITY[b.status] ?? 9);
  });

  const totalPages = Math.max(1, Math.ceil(sortedFilteredLabs.length / LABS_PER_PAGE));
  const safePage = Math.min(labPage, totalPages - 1);
  const pagedLabs = sortedFilteredLabs.slice(safePage * LABS_PER_PAGE, (safePage + 1) * LABS_PER_PAGE);

  const metric = METRICS.find((m) => m.key === activeMetric)!;
  const latestVitals = MOCK_VITALS[MOCK_VITALS.length - 1] ?? MOCK_VITALS[0]!;

  /* Resolve CSS custom property to an actual color string for Recharts */
  const [strokeColor, setStrokeColor] = useState('var(--viz-blue)');
  useEffect(() => {
    const resolved = getComputedStyle(document.documentElement).getPropertyValue(metric.cssVar).trim();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: theme-resolved CSS var read requires DOM access (SSR-unsafe)
    if (resolved) setStrokeColor(resolved);
  }, [metric.cssVar]);

  return (
    <DashboardShell title="Health Metrics">
      <div className="space-y-6">
        {/* Patient info bar */}
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
            <span className="text-primary font-bold text-sm">EH</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Eleanor Hartman</p>
            <p className="text-xs text-muted-foreground">P-001 · Last recorded: {latestVitals.date}</p>
          </div>
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard title="Heart Rate"      value={latestVitals.heartRate} unit="bpm"   icon={<Heart className="h-5 w-5" />}     color="red"    />
          <KpiCard title="Blood Pressure"  value={`${latestVitals.systolic}/${latestVitals.diastolic}`} unit="mmHg" icon={<Activity className="h-5 w-5" />}  color="purple" />
          <KpiCard title="SpO2"            value={latestVitals.spo2}      unit="%"     icon={<Droplets className="h-5 w-5" />}  color="blue"   />
          <KpiCard title="Weight"          value={latestVitals.weight}    unit="kg"    icon={<Weight className="h-5 w-5" />}    color="amber"  />
        </div>

        {/* Chart card */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 transition-colors" style={{ color: strokeColor }} aria-hidden="true" />
              <h2 className="font-semibold text-foreground text-base">Vitals Trend: 12 Months</h2>
            </div>
            <div className="flex gap-1.5" role="group" aria-label="Select metric">
              {METRICS.map((m) => (
                <button
                  key={m.key}
                  onClick={() => setActiveMetric(m.key)}
                  className={cn(
                    'h-8 px-3 rounded-lg text-xs font-semibold transition-colors border',
                    activeMetric === m.key
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-card text-muted-foreground border-border hover:bg-muted'
                  )}
                  aria-pressed={activeMetric === m.key}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeMetric}
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -8 }}
              transition={{ duration: 0.3 }}
              className="h-52"
            >
              {chartReady && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`grad-${activeMetric}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={strokeColor} stopOpacity={0.20} />
                      <stop offset="100%" stopColor={strokeColor} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                    axisLine={{ stroke: 'var(--border)' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[metric.yMin, metric.yMax]}
                    tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<VitalTooltip />} />
                  <Area
                    type="monotone"
                    dataKey={activeMetric}
                    stroke={strokeColor}
                    strokeWidth={2.5}
                    fill={`url(#grad-${activeMetric})`}
                    dot={{ r: 3, fill: strokeColor, strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: strokeColor, strokeWidth: 2, stroke: 'var(--card)' }}
                    isAnimationActive={!prefersReducedMotion}
                    animationDuration={800}
                  />
                </AreaChart>
              </ResponsiveContainer>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Lab results table */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="p-5 border-b border-border">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-foreground text-base">Lab Results</h2>
                <p className="text-xs text-muted-foreground mt-0.5">{sortedFilteredLabs.length} results</p>
              </div>
              <div className="flex items-center gap-3">
                {/* Filter pills */}
                <div className="flex gap-1" role="group" aria-label="Filter by status">
                  {([['all', 'All'], ['critical', 'Critical'], ['high', 'High'], ['normal', 'Normal']] as const).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => { setLabFilter(key); setLabPage(0); }}
                      className={cn(
                        'px-2.5 py-1.5 text-[11px] font-semibold rounded-full transition-colors border',
                        labFilter === key
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-card text-muted-foreground border-border hover:bg-muted',
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {/* Sort dropdown */}
                <select
                  value={labSort}
                  onChange={(e) => { setLabSort(e.target.value as LabSortKey); setLabPage(0); }}
                  className="h-7 rounded-lg border border-border bg-card px-2 text-[11px] text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  aria-label="Sort by"
                >
                  <option value="date">Sort: Date</option>
                  <option value="test">Sort: Test name</option>
                  <option value="status">Sort: Severity</option>
                </select>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm" aria-label="Lab results">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground">Test</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Value</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground hidden md:table-cell">Reference Range</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground hidden sm:table-cell">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {pagedLabs.map((lab) => {
                  const cfg = LAB_STATUS_CONFIG[lab.status];
                  const Icon = cfg.icon;
                  const parsed = parseRange(lab.referenceRange);
                  const numValue = parseFloat(lab.value);
                  const description = LAB_DESCRIPTIONS[lab.test];
                  return (
                    <tr key={lab.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-5 py-3">
                        <span className="font-medium text-foreground">{lab.test}</span>
                        {description && (
                          <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">{description}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-foreground num">{lab.value} <span className="text-muted-foreground text-xs">{lab.unit}</span></span>
                        {parsed && !Number.isNaN(numValue) && (
                          <LabRangeBar value={numValue} min={parsed.min} max={parsed.max} status={lab.status} />
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs hidden md:table-cell">{lab.referenceRange}</td>
                      <td className="px-4 py-3">
                        <span className={cn('inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full', cfg.badge)}>
                          <Icon className="h-3 w-3" aria-hidden="true" />
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs num hidden sm:table-cell">{lab.date}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between px-5 py-3 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Showing {safePage * LABS_PER_PAGE + 1}–{Math.min((safePage + 1) * LABS_PER_PAGE, sortedFilteredLabs.length)} of {sortedFilteredLabs.length} results
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setLabPage((p) => Math.max(0, p - 1))}
                disabled={safePage === 0}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-border bg-card text-muted-foreground hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setLabPage(i)}
                  className={cn(
                    'px-3 py-1.5 text-xs font-medium rounded-lg transition-colors',
                    safePage === i
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-border bg-card text-muted-foreground hover:bg-muted',
                  )}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setLabPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={safePage === totalPages - 1}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-border bg-card text-muted-foreground hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
