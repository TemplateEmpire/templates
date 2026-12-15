'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import { useFocusTrap } from '@/hooks/use-focus-trap';
import { useInertBackground } from '@/hooks/use-inert-background';
import { ChevronLeft, ChevronRight, Plus, X, AlertTriangle, Clock } from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import {
  MOCK_APPOINTMENTS, DEMO_WEEK_START, getDemoWeekDates,
  type AppointmentStatus, type WeekDay,
} from '@/lib/mock-data';
import { cn } from '@/lib/utils';

const HOURS = Array.from({ length: 13 }, (_, i) => i + 6); // 6:00–18:00
const GRID_START_MIN = 6 * 60;
const WEEKDAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;
const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const WEEKEND_NAMES = ['Saturday', 'Sunday'] as const;
const WEEKEND_LABELS = ['Sat', 'Sun'];

function timeToMinutes(time: string): number {
  const parts = time.split(':');
  const h = parseInt(parts[0] ?? '0', 10);
  const m = parseInt(parts[1] ?? '0', 10);
  return h * 60 + m;
}

const TOTAL_MINUTES = HOURS.length * 60;

function aptTopPct(time: string): number {
  return ((timeToMinutes(time) - GRID_START_MIN) / TOTAL_MINUTES) * 100;
}

function aptHeightPct(duration: number): number {
  return Math.max((duration / TOTAL_MINUTES) * 100, 2.5);
}

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  confirmed: 'bg-primary/15 border-primary/40 text-primary',
  pending:   'bg-[color:var(--vital-weight)]/15 border-[color:var(--vital-weight)]/40 text-[color:var(--vital-weight)]',
  cancelled: 'bg-muted border-border text-muted-foreground line-through',
};

const APPT_TYPES = ['Follow-up', 'New Patient', 'Telehealth', 'Annual Physical', 'Specialist Consult', 'Lab Review'];
const DURATIONS = [15, 30, 45, 60] as const;

/* ── Appointment type color mapping ─────────────────────────────── */

type ApptCategory = 'checkup' | 'followup' | 'intake' | 'specialist' | 'urgent';

const APPT_CATEGORY_STYLES: Record<ApptCategory, { label: string; bg: string; border: string; text: string }> = {
  checkup:    { label: 'General Checkup',    bg: 'bg-primary/15',                                          border: 'border-primary/40',                                          text: 'text-primary' },
  followup:   { label: 'Follow-up',          bg: 'bg-primary/15',                                         border: 'border-primary/40',                                         text: 'text-primary' },
  intake:     { label: 'New Patient Intake',  bg: 'bg-primary/15',                                       border: 'border-primary/40',                                       text: 'text-primary' },
  specialist: { label: 'Specialist Review',   bg: 'bg-accent/15',                                        border: 'border-primary/40',                                        text: 'text-accent-foreground' },
  urgent:     { label: 'Urgent / Walk-in',    bg: 'bg-destructive/15',                                          border: 'border-destructive/40',                                          text: 'text-destructive' },
};

const LEGEND_ITEMS: ApptCategory[] = ['checkup', 'followup', 'intake', 'specialist', 'urgent'];

function categorizeAppt(type: string): ApptCategory {
  const t = type.toLowerCase();
  if (t.includes('new patient') || t.includes('intake')) return 'intake';
  if (t.includes('follow') || t.includes('check-in') || t.includes('review') || t.includes('monitoring') || t.includes('management')) return 'followup';
  if (t.includes('consult') || t.includes('specialist') || t.includes('cardiology') || t.includes('nephrology') || t.includes('copd') || t.includes('prenatal') || t.includes('stress') || t.includes('migraine')) return 'specialist';
  if (t.includes('urgent') || t.includes('walk-in') || t.includes('emergency')) return 'urgent';
  return 'checkup';
}

function getApptStyles(type: string): string {
  const cat = categorizeAppt(type);
  const s = APPT_CATEGORY_STYLES[cat];
  return `${s.bg} ${s.border} ${s.text}`;
}

/* ── Waitlist mock ──────────────────────────────────────────────── */

const WAITLIST = [
  { name: 'Karen Mitchell', reason: 'Annual Physical' },
  { name: 'Robert Fields', reason: 'Lab Review' },
  { name: 'Diana Nguyen', reason: 'Follow-up' },
];

export default function SchedulingPage() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [panelOpen, setPanelOpen] = useState(false);
  const [showWeekend, setShowWeekend] = useState(false);
  const prefersReducedMotion = !useMotionSafe();
  const panelRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Modal a11y: trap focus inside the panel (and restore to the trigger on
  // close), and mark the rest of the page inert. Exempt the backdrop so the
  // click-to-close target stays interactive for touch / mouse users.
  useFocusTrap(panelRef, panelOpen);
  useInertBackground(panelRef, panelOpen, [overlayRef]);

  // Escape closes the panel.
  useEffect(() => {
    if (!panelOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPanelOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [panelOpen]);

  const DAY_NAMES = showWeekend ? [...WEEKDAY_NAMES, ...WEEKEND_NAMES] : [...WEEKDAY_NAMES];
  const DAY_LABELS = showWeekend ? [...WEEKDAY_LABELS, ...WEEKEND_LABELS] : [...WEEKDAY_LABELS];
  const dayCount = DAY_NAMES.length;

  // Form state
  const [form, setForm] = useState({
    patientName: '',
    date: DEMO_WEEK_START,
    startTime: '09:00',
    duration: 30 as (typeof DURATIONS)[number],
    type: APPT_TYPES[0],
    notes: '',
  });

  const weekDates = getDemoWeekDates(weekOffset);

  // Check double-booking
  const hasOverlap = MOCK_APPOINTMENTS.some((apt) => {
    const formDay = DAY_NAMES.find((d) => weekDates[d] === form.date);
    if (!formDay || apt.day !== formDay) return false;
    const formStart = timeToMinutes(form.startTime);
    const formEnd = formStart + form.duration;
    const aptStart = timeToMinutes(apt.time);
    const aptEnd = aptStart + apt.duration;
    return formStart < aptEnd && formEnd > aptStart;
  });

  const weekLabel = (() => {
    const first = weekDates['Monday'];
    const last = weekDates[DAY_NAMES[DAY_NAMES.length - 1] as WeekDay];
    return `${first} – ${last}`;
  })();

  return (
    <DashboardShell title="Scheduling">
      <div className="flex flex-col h-[calc(100vh-140px)] space-y-3">
        {/* Week navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setWeekOffset((o) => o - 1)}
              className="p-2 rounded-lg border border-border hover:bg-muted transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Previous week"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setWeekOffset(0)}
              className="h-9 px-4 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors"
            >
              Today
            </button>
            <button
              onClick={() => setWeekOffset((o) => o + 1)}
              className="p-2 rounded-lg border border-border hover:bg-muted transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Next week"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="text-sm font-medium text-foreground num">{weekLabel}</span>
          </div>
          <div className="flex items-center gap-3">
            {/* Work week / full week toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Full week</span>
              <button
                onClick={() => setShowWeekend((v) => !v)}
                className={cn(
                  'relative h-6 w-11 rounded-full transition-colors duration-200',
                  showWeekend ? 'bg-primary' : 'bg-muted',
                )}
                role="switch"
                aria-checked={showWeekend}
                aria-label="Show weekends"
              >
                <span
                  className={cn(
                    'absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200',
                    showWeekend && 'translate-x-5',
                  )}
                />
              </button>
            </div>
            {/* Waitlist badge */}
            <div className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg bg-accent/10 border border-primary/20" title={WAITLIST.map((w) => `${w.name}: ${w.reason}`).join('\n')}>
              <Clock className="h-3.5 w-3.5 text-accent-foreground" aria-hidden="true" />
              <span className="text-xs font-semibold text-accent-foreground dark:text-accent-foreground">{WAITLIST.length} patients on waitlist</span>
            </div>
            <button
              onClick={() => setPanelOpen(true)}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Appointment
            </button>
          </div>
        </div>

        {/* Appointment type legend */}
        <div className="flex flex-wrap items-center gap-2 px-1">
          {LEGEND_ITEMS.map((cat) => {
            const s = APPT_CATEGORY_STYLES[cat];
            return (
              <span key={cat} className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border', s.bg, s.border, s.text)}>
                <span className={cn('w-2 h-2 rounded-full', s.bg.replace('/15', ''), 'ring-1', s.border)} aria-hidden="true" />
                {s.label}
              </span>
            );
          })}
        </div>

        {/* Calendar grid */}
        <div className="rounded-xl border border-border bg-card overflow-hidden flex-1 min-h-0">
          {/* Day header — min-w ensures intentional horizontal scroll on mobile */}
          <div className="min-w-[600px] h-full flex flex-col">
          <div className="grid border-b border-border" style={{ gridTemplateColumns: `56px repeat(${dayCount}, 1fr)` }}>
            <div className="h-14" />
            {DAY_NAMES.map((day, i) => (
              <div key={day} className="h-14 flex items-center justify-center gap-2 border-l border-border">
                <span className="text-sm font-medium text-muted-foreground">{DAY_LABELS[i]}</span>
                <span className="text-sm font-bold text-foreground num">{weekDates[day].split('-')[2]}</span>
              </div>
            ))}
          </div>

          {/* Time grid — fills remaining card height */}
          <div className="relative flex-1 min-h-0">
            <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `56px repeat(${dayCount}, 1fr)` }}>
              {/* Time labels */}
              <div className="relative">
                {HOURS.map((h) => (
                  <div
                    key={h}
                    className="absolute left-0 right-0 flex items-start justify-end pr-2"
                    style={{ top: `${((h - HOURS[0]!) / HOURS.length) * 100}%` }}
                  >
                    <span className="text-[11px] text-muted-foreground num">{h}:00</span>
                  </div>
                ))}
              </div>

              {/* Day columns */}
              {DAY_NAMES.map((day) => {
                const dayApts = MOCK_APPOINTMENTS.filter((a) => a.day === day);
                return (
                  <div key={day} className="relative border-l border-border">
                    {/* Hour lines — skip first (covered by container border) */}
                    {HOURS.slice(1).map((h) => (
                      <div
                        key={h}
                        className="absolute inset-x-0 border-t border-border/50"
                        style={{ top: `${((h - HOURS[0]!) / HOURS.length) * 100}%` }}
                      />
                    ))}
                    {/* Appointments */}
                    {dayApts.map((apt) => (
                      <div
                        key={apt.id}
                        className={cn(
                          'absolute inset-x-1 rounded-md border px-2 py-1 overflow-hidden',
                          apt.status === 'cancelled'
                            ? STATUS_STYLES.cancelled
                            : getApptStyles(apt.type)
                        )}
                        style={{ top: `${aptTopPct(apt.time)}%`, height: `${aptHeightPct(apt.duration)}%` }}
                        title={`${apt.patientName}: ${apt.type} (${apt.time}, ${apt.duration}min)`}
                      >
                        <p className="text-xs font-semibold truncate">{apt.patientName}</p>
                        <p className="text-[11px] truncate opacity-75">{apt.time} · {apt.type}</p>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
          </div>{/* /min-w-[600px] */}
        </div>
      </div>

      {/* New Appointment slide panel */}
      <AnimatePresence>
        {panelOpen && (
          <>
            <motion.div
              key="panel-overlay"
              ref={overlayRef}
              initial={false}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm"
              onClick={() => setPanelOpen(false)}
            />
            <motion.aside
              key="panel"
              ref={panelRef}
              initial={false}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 400, damping: 35 }}
              className="fixed right-0 bottom-0 top-0 z-50 w-full max-w-md bg-card border-l border-border flex flex-col shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-labelledby="new-appt-heading"
              tabIndex={-1}
            >
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 id="new-appt-heading" className="text-base font-semibold text-foreground">New Appointment</h2>
                <button
                  onClick={() => setPanelOpen(false)}
                  className="p-2 rounded-lg text-muted-foreground hover:bg-muted min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label="Close panel"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div role="status" aria-live="polite">
                  {hasOverlap && form.patientName && (
                    <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                      <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>This time slot overlaps with an existing appointment.</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label htmlFor="pt-name" className="text-sm font-medium text-foreground">Patient Name</label>
                  <input
                    id="pt-name"
                    className="flex h-11 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
                    placeholder="Enter patient name"
                    value={form.patientName}
                    onChange={(e) => setForm((f) => ({ ...f, patientName: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="apt-date" className="text-sm font-medium text-foreground">Date</label>
                    <input
                      id="apt-date"
                      type="date"
                      className="flex h-11 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
                      value={form.date}
                      onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="apt-time" className="text-sm font-medium text-foreground">Start Time</label>
                    <input
                      id="apt-time"
                      type="time"
                      className="flex h-11 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
                      value={form.startTime}
                      onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                    />
                  </div>
                </div>

                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium text-foreground">Duration</legend>
                  <div className="flex gap-2 flex-wrap">
                    {DURATIONS.map((d) => (
                      <label key={d} className="cursor-pointer">
                        <input
                          type="radio"
                          name="duration"
                          value={d}
                          checked={form.duration === d}
                          onChange={() => setForm((f) => ({ ...f, duration: d }))}
                          className="sr-only"
                        />
                        <span className={cn(
                          'inline-flex items-center justify-center h-9 w-16 rounded-lg text-sm font-medium border transition-colors',
                          form.duration === d
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card text-foreground border-border hover:bg-muted'
                        )}>
                          {d} min
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="space-y-1">
                  <label htmlFor="apt-type" className="text-sm font-medium text-foreground">Appointment Type</label>
                  <select
                    id="apt-type"
                    className="flex h-11 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
                    value={form.type}
                    onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                  >
                    {APPT_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="apt-notes" className="text-sm font-medium text-foreground">Notes</label>
                  <textarea
                    id="apt-notes"
                    rows={3}
                    className="flex w-full rounded-lg border border-input bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none transition-colors"
                    placeholder="Optional notes..."
                    value={form.notes}
                    onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  />
                </div>
              </div>

              <div className="flex gap-3 p-5 border-t border-border">
                <button
                  onClick={() => setPanelOpen(false)}
                  className="flex-1 h-11 rounded-lg border border-border text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setPanelOpen(false)}
                  disabled={!form.patientName}
                  className="flex-1 h-11 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none transition-colors"
                >
                  Book Appointment
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </DashboardShell>
  );
}
