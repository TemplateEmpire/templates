/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities with inline
   `animationDelay` stagger. */
import Link from 'next/link';
import {
  Calendar, Video, RefreshCw, MessageSquare, FlaskConical,
  Heart, Droplets, Wind, Weight, TrendingDown, TrendingUp, Minus,
  ChevronRight, Pill,
} from 'lucide-react';
import { PortalShell } from '@/components/portal/portal-shell';
import { cn } from '@/lib/utils';

/* ── Quick Actions ─────────────────────────────────────────────── */
const QUICK_ACTIONS = [
  { label: 'Book appointment', href: '/portal/appointments', icon: Calendar, color: 'text-primary' },
  { label: 'Request refill', href: '/portal/medications', icon: Pill, color: 'text-[color:var(--vital-bp)]' },
  { label: 'Message care team', href: '/portal/messages', icon: MessageSquare, color: 'text-[color:var(--vital-spo2-text)]' },
  { label: 'View results', href: '/portal/results', icon: FlaskConical, color: 'text-[color:var(--vital-weight-text)]' },
];

/* ── Recent Activity ───────────────────────────────────────────── */
const RECENT_ACTIVITY = [
  { id: 1, text: 'Lab results posted: Comprehensive Metabolic Panel', time: '2 days ago', icon: FlaskConical, color: 'bg-[color:var(--vital-spo2)]/10 text-[color:var(--vital-spo2-text)]' },
  { id: 2, text: 'Appointment confirmed: Dr. Sarah Chen, June 15', time: '3 days ago', icon: Calendar, color: 'bg-primary/10 text-primary' },
  { id: 3, text: 'Prescription refilled: Metformin 1500mg ER', time: '5 days ago', icon: Pill, color: 'bg-[color:var(--vital-bp)]/10 text-[color:var(--vital-bp)]' },
  { id: 4, text: 'Message from Dr. Chen: Follow-up care instructions', time: '1 week ago', icon: MessageSquare, color: 'bg-[color:var(--vital-weight)]/10 text-[color:var(--vital-weight-text)]' },
];

/* ── Vitals Snapshot ───────────────────────────────────────────── */
const VITALS_SNAPSHOT = [
  { label: 'Heart Rate', value: '69', unit: 'bpm', icon: Heart, trend: 'down' as const, color: 'text-[color:var(--vital-hr)]', bg: 'bg-[color:var(--vital-hr)]/10' },
  { label: 'Blood Pressure', value: '116/74', unit: 'mmHg', icon: Droplets, trend: 'down' as const, color: 'text-[color:var(--vital-bp)]', bg: 'bg-[color:var(--vital-bp)]/10' },
  { label: 'SpO2', value: '99', unit: '%', icon: Wind, trend: 'stable' as const, color: 'text-[color:var(--vital-spo2-text)]', bg: 'bg-[color:var(--vital-spo2)]/10' },
  { label: 'Weight', value: '72.1', unit: 'kg', icon: Weight, trend: 'down' as const, color: 'text-[color:var(--vital-weight-text)]', bg: 'bg-[color:var(--vital-weight)]/10' },
];

const TREND_ICON = {
  up: TrendingUp,
  down: TrendingDown,
  stable: Minus,
} as const;

export default function PortalHomePage() {
  return (
    <PortalShell>
      <div className="space-y-5">
        {/* Greeting */}
        <div className="animate-fade-up">
          <h1 className="text-2xl font-bold text-foreground font-display">
            Welcome back, Eleanor
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Here&apos;s an overview of your health and upcoming care.
          </p>
        </div>

        {/* Next Appointment Card */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card p-5 lg:p-6"
          style={{ animationDelay: '70ms' }}
        >
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                Next Appointment
              </p>
              <h2 className="text-lg font-semibold text-foreground font-display">
                Dr. Sarah Chen: Follow-up Visit
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                June 15, 2025 at 10:00 AM
              </p>
              <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
                <Video className="h-3 w-3" aria-hidden="true" />
                Telehealth
              </span>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
                <Video className="h-4 w-4" aria-hidden="true" />
                Join telehealth
              </button>
              <button className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-border bg-card text-foreground text-sm font-semibold hover:bg-muted transition-colors">
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Reschedule
              </button>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div
          className="animate-fade-up grid grid-cols-2 lg:grid-cols-4 gap-3"
          style={{ animationDelay: '140ms' }}
        >
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.label}
                href={action.href}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border bg-card hover:bg-muted transition-colors group text-center min-h-[88px] justify-center"
              >
                <Icon className={cn('h-5 w-5', action.color)} aria-hidden="true" />
                <span className="text-sm font-medium text-foreground">{action.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Recent Activity */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card"
          style={{ animationDelay: '210ms' }}
        >
          <div className="flex items-center justify-between p-5 border-b border-border">
            <h3 className="font-semibold text-foreground">Recent Activity</h3>
          </div>
          <ul className="divide-y divide-border">
            {RECENT_ACTIVITY.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id} className="flex items-start gap-3 px-5 py-3.5">
                  <span className={cn('mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0', item.color)}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{item.text}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{item.time}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Health Snapshot */}
        <div className="animate-fade-up" style={{ animationDelay: '280ms' }}>
          <h3 className="font-semibold text-foreground mb-3">Health Snapshot</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {VITALS_SNAPSHOT.map((vital) => {
              const Icon = vital.icon;
              const TIcon = TREND_ICON[vital.trend];
              return (
                <div
                  key={vital.label}
                  className="rounded-xl border border-border bg-card p-4"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className={cn('inline-flex items-center justify-center w-7 h-7 rounded-full', vital.bg)}>
                      <Icon className={cn('h-3.5 w-3.5', vital.color)} aria-hidden="true" />
                    </span>
                    <span className="text-xs text-muted-foreground font-medium">{vital.label}</span>
                  </div>
                  <div className="flex items-end gap-1.5">
                    <span className="text-xl font-bold text-foreground num">{vital.value}</span>
                    <span className="text-xs text-muted-foreground mb-0.5">{vital.unit}</span>
                    <TIcon className={cn('h-3.5 w-3.5 ml-auto mb-0.5', vital.color)} aria-hidden="true" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* View all link */}
        <div
          className="animate-fade-up flex justify-center"
          style={{ animationDelay: '350ms' }}
        >
          <Link
            href="/portal/results/"
            className="text-sm text-primary font-medium flex items-center gap-1 hover:underline"
          >
            View all health records <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </PortalShell>
  );
}
