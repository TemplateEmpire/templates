'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import {
  Activity, FlaskConical, Pill, StickyNote, HeartPulse,
  Eye, EyeOff, UserCircle2, ChevronRight, AlertTriangle,
  FileText, ChevronDown, ChevronUp,
} from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { MOCK_TIMELINE_EVENTS, type TimelineEventType } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

type FilterType = TimelineEventType | 'all';

const TYPE_CONFIG: Record<TimelineEventType, { label: string; icon: React.ElementType; dot: string; badge: string }> = {
  visit:      { label: 'Visit',      icon: Activity,      dot: 'bg-primary',                              badge: 'bg-accent text-accent-foreground' },
  lab:        { label: 'Lab',        icon: FlaskConical,  dot: 'bg-[var(--vital-spo2)]',                  badge: 'bg-[color:var(--vital-spo2)]/10 text-[color:var(--vital-spo2-text)]' },
  medication: { label: 'Medication', icon: Pill,          dot: 'bg-[var(--vital-bp)]',                    badge: 'bg-[color:var(--vital-bp)]/10 text-[color:var(--vital-bp)]' },
  note:       { label: 'Note',       icon: StickyNote,    dot: 'bg-[var(--vital-weight)]',                badge: 'bg-[color:var(--vital-weight)]/10 text-[color:var(--vital-weight-text)]' },
  vital:      { label: 'Vital',      icon: HeartPulse,    dot: 'bg-[var(--vital-hr)]',                    badge: 'bg-[color:var(--vital-hr)]/10 text-[color:var(--vital-hr)]' },
};

const FILTER_PILLS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'visit', label: 'Visits' },
  { key: 'lab', label: 'Labs' },
  { key: 'medication', label: 'Medications' },
  { key: 'note', label: 'Notes' },
  { key: 'vital', label: 'Vitals' },
];

/* ── Patient Demographics Data ──────────────────────────────────── */

const PATIENT_MEDICATIONS = [
  { name: 'Metformin 1500mg ER', schedule: 'Daily' },
  { name: 'Lisinopril 10mg', schedule: 'Daily' },
  { name: 'Atorvastatin 20mg', schedule: 'Nightly' },
  { name: 'Metoprolol 25mg', schedule: 'Twice daily' },
];

const PATIENT_ALLERGIES: { name: string; severity: 'Severe' | 'Moderate' | 'Mild' }[] = [
  { name: 'Penicillin', severity: 'Severe' },
  { name: 'Sulfa drugs', severity: 'Moderate' },
  { name: 'Latex', severity: 'Mild' },
];

const ALLERGY_BADGE: Record<string, string> = {
  Severe: 'bg-severity-error/15 text-severity-error border-severity-error/20',
  Moderate: 'bg-severity-warning/15 text-severity-warning border-severity-warning/20',
  Mild: 'bg-severity-success/15 text-severity-success border-severity-success/20',
};

const PATIENT_CONDITIONS = [
  { name: 'Type 2 Diabetes', code: 'E11.9' },
  { name: 'Hypertension', code: 'I10' },
  { name: 'Hyperlipidemia', code: 'E78.5' },
];

/* ── Demographics Sidebar Component ─────────────────────────────── */

function PatientDemographicsSidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <aside className={cn(
      'w-full lg:w-72 shrink-0 space-y-3',
      collapsed && 'lg:space-y-0'
    )}>
      {/* Mobile toggle */}
      <button
        onClick={onToggle}
        className="flex lg:hidden items-center justify-between w-full rounded-xl border border-border bg-card p-3 text-sm font-semibold text-foreground"
        aria-expanded={!collapsed}
      >
        <span className="flex items-center gap-2">
          <UserCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
          Patient Demographics
        </span>
        {collapsed ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronUp className="h-4 w-4 text-muted-foreground" />}
      </button>

      <div className={cn(
        'space-y-3',
        collapsed && 'hidden lg:block lg:space-y-3'
      )}>
        {/* Patient Info Card */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <UserCircle2 className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">Eleanor Hartman</p>
              <p className="text-xs text-muted-foreground">DOB: Mar 15, 1962 (Age 63)</p>
            </div>
          </div>
          <dl className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">MRN</dt>
              <dd className="font-medium text-foreground num">P-001</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Insurance</dt>
              <dd className="font-medium text-foreground">Aetna PPO</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Primary Provider</dt>
              <dd className="font-medium text-foreground">Dr. Sarah Chen</dd>
            </div>
          </dl>
        </div>

        {/* Active Medications */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 mb-2.5">
            <Pill className="h-3.5 w-3.5 text-[color:var(--vital-bp)]" aria-hidden="true" />
            <h3 className="text-xs font-semibold text-foreground uppercase tracking-wide">Active Medications</h3>
          </div>
          <ul className="space-y-2">
            {PATIENT_MEDICATIONS.map((med) => (
              <li key={med.name} className="text-xs">
                <p className="font-medium text-foreground">{med.name}</p>
                <p className="text-muted-foreground">{med.schedule}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Allergies */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 mb-2.5">
            <AlertTriangle className="h-3.5 w-3.5 text-severity-error" aria-hidden="true" />
            <h3 className="text-xs font-semibold text-foreground uppercase tracking-wide">Allergies</h3>
          </div>
          <ul className="space-y-1.5">
            {PATIENT_ALLERGIES.map((allergy) => (
              <li key={allergy.name} className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">{allergy.name}</span>
                <span className={cn(
                  'inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold border',
                  ALLERGY_BADGE[allergy.severity]
                )}>
                  {allergy.severity}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Conditions */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 mb-2.5">
            <FileText className="h-3.5 w-3.5 text-[color:var(--vital-spo2-text)]" aria-hidden="true" />
            <h3 className="text-xs font-semibold text-foreground uppercase tracking-wide">Conditions</h3>
          </div>
          <ul className="space-y-1.5">
            {PATIENT_CONDITIONS.map((cond) => (
              <li key={cond.code} className="text-xs">
                <span className="font-medium text-foreground">{cond.name}</span>
                <span className="text-muted-foreground ml-1.5 num">ICD-10: {cond.code}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}

/* ── Main Page ──────────────────────────────────────────────────── */

export default function PatientTimelinePage() {
  const [filter, setFilter] = useState<FilterType>('all');
  const [phiVisible, setPhiVisible] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const prefersReducedMotion = !useMotionSafe();

  const filtered = filter === 'all'
    ? MOCK_TIMELINE_EVENTS
    : MOCK_TIMELINE_EVENTS.filter((e) => e.type === filter);

  const lastVisit = MOCK_TIMELINE_EVENTS.find((e) => e.type === 'visit');

  return (
    <DashboardShell title="Patient Timeline">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Demographics sidebar */}
        <PatientDemographicsSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((v) => !v)}
        />

        {/* Timeline content */}
        <div className="flex-1 min-w-0 flex flex-col h-[calc(100vh-140px)] overflow-hidden">
        {/* Fixed header zone */}
        <div className="space-y-4 shrink-0 pb-4">
        {/* Screen reader announcement for PHI visibility state */}
        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {phiVisible ? 'Patient name revealed.' : 'Patient name hidden for privacy.'}
        </div>
        {/* Patient selector bar */}
        <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <UserCircle2 className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'text-sm font-semibold text-foreground transition-all duration-300',
                    !phiVisible && 'blur-sm select-none'
                  )}
                  aria-label={phiVisible ? 'Eleanor Hartman' : 'Patient name hidden'}
                >
                  Eleanor Hartman
                </span>
                <button
                  onClick={() => setPhiVisible((v) => !v)}
                  className="p-1 rounded text-muted-foreground hover:text-foreground min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label={phiVisible ? 'Hide patient name' : 'Reveal patient name'}
                >
                  {phiVisible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">P-001 · Type 2 Diabetes, Hypertension</p>
            </div>
          </div>
          <button className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors">
            Switch patient
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Stats summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: 'Total Events', value: MOCK_TIMELINE_EVENTS.length },
            { label: 'Last Visit', value: lastVisit?.date ?? '-' },
            { label: 'Next Scheduled', value: '2025-02-15' },
          ].map((s) => (
            <div key={s.label} className="rounded-lg border border-border bg-card p-3 text-center">
              <p className="text-lg font-bold text-foreground num">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter timeline events">
          {FILTER_PILLS.map((pill) => (
            <button
              key={pill.key}
              onClick={() => setFilter(pill.key)}
              className={cn(
                'h-9 px-4 rounded-full text-sm font-medium transition-colors border',
                filter === pill.key
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-foreground border-border hover:bg-muted hover:text-foreground'
              )}
              aria-pressed={filter === pill.key}
            >
              {pill.label}
            </button>
          ))}
        </div>
        </div>

        {/* Scrollable timeline */}
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scroll container: focusable so the keyboard can scroll it */}
        <div tabIndex={0} className="flex-1 overflow-y-auto min-h-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary" data-lenis-prevent>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={filter}
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {filtered.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-12">No events match this filter.</p>
            ) : (
              <ol className="relative" aria-label="Patient timeline">
                {filtered.map((event, index) => {
                  const cfg = TYPE_CONFIG[event.type];
                  const Icon = cfg.icon;
                  return (
                    <motion.li
                      key={event.id}
                      initial={false}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: prefersReducedMotion ? 0 : index * 0.08, duration: 0.4 }}
                      viewport={{ once: true, amount: 0.1 }}
                      className="relative flex gap-4 pb-8 last:pb-0"
                    >
                      {/* Connector line */}
                      <div className="flex flex-col items-center shrink-0">
                        <div className={cn('w-9 h-9 rounded-full flex items-center justify-center shrink-0', cfg.dot + '/15')}>
                          <Icon className={cn('h-4 w-4', cfg.dot.replace('bg-', 'text-'))} aria-hidden="true" />
                        </div>
                        <div className="w-px flex-1 bg-border mt-2" aria-hidden="true" />
                      </div>

                      {/* Card */}
                      <div className="flex-1 rounded-xl border border-border bg-card p-4 mb-2">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className={cn('inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full', cfg.badge)}>
                            <Icon className="h-3 w-3" aria-hidden="true" />
                            {cfg.label}
                          </span>
                          <time dateTime={event.date} className="text-xs text-muted-foreground shrink-0 num">
                            {event.date}
                          </time>
                        </div>
        <p className="text-sm font-semibold text-foreground mb-1">{event.title}</p>
                        <p className="text-sm text-muted-foreground leading-relaxed">{event.description}</p>
                        <p className="text-xs text-muted-foreground mt-2 font-medium">{event.provider}</p>
                      </div>
                    </motion.li>
                  );
                })}
              </ol>
            )}
          </motion.div>
        </AnimatePresence>
        </div>
        </div>
      </div>
    </DashboardShell>
  );
}
