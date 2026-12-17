'use client';

/* "use client" remains because Recharts requires client-side rendering
   (gated by `useClientReady`). The Motion import previously used for
   variants+staggerChildren mount orchestration has been removed; the
   per-section stagger is now driven by CSS `animate-fade-up` with inline
   `animationDelay`. */
import Link from 'next/link';
import { useClientReady } from "@/hooks/use-client-ready";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import {
  Calendar, Activity, ClipboardList, Clock,
  ChevronRight, Users, MessageSquare,
} from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { LiveActivityRail } from '@/components/ui/live-activity-rail';
import { LIVE_ACTIVITY_EVENTS } from '@/lib/live-activity-data';
import { MOCK_TIMELINE_EVENTS } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

const EVENT_TYPE_COLORS: Record<string, string> = {
  visit:      'bg-primary/10 text-primary',
  lab:        'bg-[color:var(--vital-spo2)]/10 text-[color:var(--vital-spo2-text)]',
  medication: 'bg-[color:var(--vital-bp)]/10 text-[color:var(--vital-bp)]',
  note:       'bg-[color:var(--vital-weight)]/10 text-[color:var(--vital-weight-text)]',
  vital:      'bg-[color:var(--vital-hr)]/10 text-[color:var(--vital-hr)]',
};

/* ── Today's Schedule (inline mock) ─────────────────────────────── */
const TODAY_SCHEDULE = [
  { id: 'TS-1', time: '9:00 AM',  patient: 'Eleanor Hartman',  type: 'Follow-up',   status: 'confirmed' as const },
  { id: 'TS-2', time: '9:45 AM',  patient: 'James Thornton',   type: 'New Patient',  status: 'confirmed' as const },
  { id: 'TS-3', time: '10:30 AM', patient: 'Priya Nair',       type: 'Lab Review',   status: 'pending' as const },
  { id: 'TS-4', time: '11:15 AM', patient: 'Marcus Webb',      type: 'Cardiology',   status: 'confirmed' as const },
  { id: 'TS-5', time: '1:00 PM',  patient: 'Sofia Reyes',      type: 'Follow-up',    status: 'pending' as const },
];

/* ── Patient Volume (last 7 days) ─────────────────────────────── */
const PATIENT_VOLUME = [
  { day: 'Mon', count: 34 },
  { day: 'Tue', count: 28 },
  { day: 'Wed', count: 41 },
  { day: 'Thu', count: 37 },
  { day: 'Fri', count: 45 },
  { day: 'Sat', count: 12 },
  { day: 'Sun', count: 8 },
];

export default function DashboardPage() {
  const recentEvents = MOCK_TIMELINE_EVENTS.slice(0, 5);
  const chartReady = useClientReady();

  return (
    <DashboardShell title="Overview">
      <div className="space-y-8">
        {/* Welcome */}
        <div className="animate-fade-up">
          <h2 className="text-2xl font-bold text-foreground font-display">
            Good morning, Dr. Chen 👋
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Here&apos;s your clinical overview for today, Monday June 9.
          </p>
        </div>

        {/* KPI row */}
        <div
          className="animate-fade-up grid grid-cols-2 lg:grid-cols-5 gap-4"
          style={{ animationDelay: '70ms' }}
        >
          <KpiCard title="Today's Appointments" value={12} icon={<Calendar className="h-5 w-5" />} color="teal" trend={8} trendLabel="vs last week" />
          <KpiCard title="Active Patients" value={248} icon={<Activity className="h-5 w-5" />} color="blue" trend={3} trendLabel="this month" />
          <KpiCard title="Pending Results" value={3} icon={<ClipboardList className="h-5 w-5" />} color="amber" />
          <KpiCard title="Avg Wait Time" value={8} unit="min" icon={<Clock className="h-5 w-5" />} color="purple" trend={-12} trendLabel="vs avg" />
          <KpiCard title="Messages Unread" value={5} icon={<MessageSquare className="h-5 w-5" />} color="teal" trend={2} trendLabel="new today" />
        </div>

        {/* Patient Volume sparkline */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card p-5"
          style={{ animationDelay: '140ms' }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 className="font-semibold text-foreground text-sm">Patient Volume: Last 7 Days</h3>
            </div>
            <span className="text-xs text-muted-foreground">
              {PATIENT_VOLUME.reduce((s, d) => s + d.count, 0)} total
            </span>
          </div>
          <div className="h-52">
            {chartReady && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PATIENT_VOLUME} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="grad-volume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.20} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                  axisLine={false}
                  tickLine={false}
                  width={32}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--popover)',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: 'var(--border)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: 'var(--muted-foreground)' }}
                  formatter={(value: unknown) => [`${value} patients`, 'Volume']}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  fill="url(#grad-volume)"
                  dot={{ r: 2.5, fill: 'var(--primary)', strokeWidth: 0 }}
                  activeDot={{ r: 4, fill: 'var(--primary)', strokeWidth: 2, stroke: 'var(--card)' }}
                />
              </AreaChart>
            </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div
          className="animate-fade-up flex flex-wrap gap-3"
          style={{ animationDelay: '210ms' }}
        >
          <Link
            href="/dashboard/scheduling/"
            className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            View schedule
          </Link>
          <Link
            href="/dashboard/patient-timeline/"
            className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-border bg-card text-foreground text-sm font-semibold hover:bg-muted transition-colors"
          >
            <Activity className="h-4 w-4" aria-hidden="true" />
            Patient timeline
          </Link>
          <Link
            href="/dashboard/health-metrics/"
            className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-border bg-card text-foreground text-sm font-semibold hover:bg-muted transition-colors"
          >
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            Review results
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent activity */}
          <div
            className="animate-fade-up rounded-xl border border-border bg-card flex flex-col"
            style={{ animationDelay: '280ms' }}
          >
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h3 className="font-semibold text-foreground">Recent Activity</h3>
              <Link href="/dashboard/patient-timeline/" className="text-xs text-primary underline flex items-center gap-1">
                View all <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
            <ul className="divide-y divide-border flex-1">
              {recentEvents.map((event) => (
                <li key={event.id} className="flex items-start gap-3 px-5 py-3.5">
                  <span className={`mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold uppercase shrink-0 ${EVENT_TYPE_COLORS[event.type] ?? 'bg-muted text-muted-foreground'}`}>
                    {event.type.slice(0, 2)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{event.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{event.provider} · {event.date}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Today's Schedule */}
          <div
            className="animate-fade-up rounded-xl border border-border bg-card flex flex-col"
            style={{ animationDelay: '350ms' }}
          >
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h3 className="font-semibold text-foreground">Today&apos;s Schedule</h3>
              <span className="text-xs text-muted-foreground">{TODAY_SCHEDULE.length} appointments</span>
            </div>
            <ul className="divide-y divide-border flex-1">
              {TODAY_SCHEDULE.map((appt) => (
                <li key={appt.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="text-xs font-mono text-muted-foreground w-16 shrink-0">{appt.time}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{appt.patient}</p>
                    <p className="text-xs text-muted-foreground">{appt.type}</p>
                  </div>
                  <span className={cn(
                    'inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0',
                    appt.status === 'confirmed'
                      ? 'bg-primary/10 text-primary'
                      : 'bg-accent/10 text-accent-foreground'
                  )}>
                    {appt.status === 'confirmed' ? 'Confirmed' : 'Pending'}
                  </span>
                </li>
              ))}
            </ul>
            <div className="p-4 border-t border-border">
              <Link href="/dashboard/scheduling/" className="text-xs text-primary underline flex items-center gap-1">
                View full schedule <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Clinical Alerts */}
          <div
            className="animate-fade-up rounded-xl border border-border bg-card flex flex-col"
            style={{ animationDelay: '420ms' }}
          >
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h3 className="font-semibold text-foreground">Clinical Alerts</h3>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-destructive/10 text-destructive">3 unresolved</span>
            </div>
            <ul className="divide-y divide-border flex-1">
              {[
                { color: 'bg-destructive/10 text-destructive border-destructive/20', label: 'Critical', patient: 'Eleanor Hartman', message: 'TSH 6.8 mIU/L: above reference range. Follow-up recommended.', time: '2 hours ago' },
                { color: 'bg-accent/10 text-accent-foreground border-primary/20', label: 'Warning', patient: 'Marcus Webb', message: 'Prescription refill pending: Metformin 1500mg ER. 0 refills remaining.', time: '5 hours ago' },
                { color: 'bg-primary/10 text-primary border-primary/20', label: 'Info', patient: 'Sofia Reyes', message: 'Pre-visit intake form completed. Ready for review.', time: '1 day ago' },
              ].map((alert) => (
                <li key={alert.patient} className="flex items-start gap-3 px-5 py-3.5">
                  <span className={`mt-0.5 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${alert.color}`}>
                    {alert.label}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{alert.patient}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{alert.time}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
      </div>
    </DashboardShell>
  );
}
