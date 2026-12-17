'use client';

/* "use client" remains because of the filter-tab useState. The Motion
   import previously used for staggered card entry has been removed; the
   CSS `animate-fade-up` utility with inline `animationDelay` covers the
   same effect. */
import { useState } from 'react';
import { Stethoscope, FlaskConical, Heart, Pill } from 'lucide-react';
import { PortalShell } from '@/components/portal/portal-shell';
import { cn } from '@/lib/utils';

/* ── Types ───────────────────────────────────────────────────────── */

type EventType = 'visit' | 'lab' | 'vital' | 'medication';
type FilterTab = 'all' | EventType;

interface TimelineEvent {
  id: string;
  date: string;
  type: EventType;
  title: string;
  detail: string;
  labSnippet?: string;
  providerInitials?: string;
  providerColor?: string;
  dosage?: string;
}

/* ── Data ────────────────────────────────────────────────────────── */

const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: 'evt-1',
    date: 'Nov 28, 2024',
    type: 'visit',
    title: 'Quarterly Diabetes Review',
    detail: 'Dr. Sarah Chen: HbA1c improved to 7.1%. Medication adjusted.',
    providerInitials: 'SC',
    providerColor: 'bg-primary',
  },
  {
    id: 'evt-2',
    date: 'Nov 20, 2024',
    type: 'lab',
    title: 'Comprehensive Metabolic Panel',
    detail: 'Fasting glucose 118, Creatinine 0.92, borderline, monitoring.',
    labSnippet: 'HbA1c: 7.1% \u00b7 Glucose: 118 mg/dL',
  },
  {
    id: 'evt-3',
    date: 'Nov 7, 2024',
    type: 'vital',
    title: 'Home BP Reading',
    detail: '118/74 mmHg, Pulse 69 bpm, within target.',
  },
  {
    id: 'evt-4',
    date: 'Oct 31, 2024',
    type: 'medication',
    title: 'Metformin Dose Change',
    detail: 'Increased from 1000mg to 1500mg ER.',
    dosage: '1500mg ER',
  },
  {
    id: 'evt-5',
    date: 'Oct 10, 2024',
    type: 'lab',
    title: 'HbA1c & Lipid Panel',
    detail: 'HbA1c 7.3%, LDL 94, HDL 52, improving.',
    labSnippet: 'HbA1c: 7.3% \u00b7 LDL: 94 mg/dL',
  },
  {
    id: 'evt-6',
    date: 'Sep 12, 2024',
    type: 'visit',
    title: 'Blood Pressure Follow-Up',
    detail: 'Dr. Sarah Chen: BP stable on Lisinopril 10mg.',
    providerInitials: 'SC',
    providerColor: 'bg-primary',
  },
  {
    id: 'evt-7',
    date: 'Aug 15, 2024',
    type: 'medication',
    title: 'Atorvastatin Started',
    detail: '20mg nightly for cholesterol management.',
    dosage: '20mg',
  },
  {
    id: 'evt-8',
    date: 'Jul 22, 2024',
    type: 'visit',
    title: 'Annual Physical',
    detail: 'Dr. Sarah Chen: Comprehensive exam, all screenings ordered.',
    providerInitials: 'SC',
    providerColor: 'bg-primary',
  },
];

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'visit', label: 'Visits' },
  { key: 'lab', label: 'Labs' },
  { key: 'medication', label: 'Medications' },
  { key: 'vital', label: 'Vitals' },
];

const TYPE_CONFIG: Record<EventType, {
  icon: React.ElementType;
  borderColor: string;
  iconBg: string;
  iconColor: string;
}> = {
  visit: {
    icon: Stethoscope,
    borderColor: 'border-l-blue-500',
    iconBg: 'bg-primary/15',
    iconColor: 'text-primary',
  },
  lab: {
    icon: FlaskConical,
    borderColor: 'border-l-amber-500',
    iconBg: 'bg-accent/15',
    iconColor: 'text-accent-foreground',
  },
  vital: {
    icon: Heart,
    borderColor: 'border-l-rose-500',
    iconBg: 'bg-destructive/15',
    iconColor: 'text-destructive',
  },
  medication: {
    icon: Pill,
    borderColor: 'border-l-emerald-500',
    iconBg: 'bg-primary/15',
    iconColor: 'text-primary',
  },
};

/* ── Component ───────────────────────────────────────────────────── */

export default function HealthTimelinePage() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  const filtered = activeFilter === 'all'
    ? TIMELINE_EVENTS
    : TIMELINE_EVENTS.filter((e) => e.type === activeFilter);

  return (
    <PortalShell>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-xl font-semibold text-foreground">Health Timeline</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Your complete medical history in chronological order.
          </p>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1.5 flex-wrap" role="group" aria-label="Filter timeline events">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              className={cn(
                'h-8 px-3 rounded-lg text-xs font-semibold transition-colors border',
                activeFilter === tab.key
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-foreground border-border hover:bg-muted'
              )}
              aria-pressed={activeFilter === tab.key}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Timeline */}
        <div className="space-y-3">
          {filtered.map((event, index) => {
            const config = TYPE_CONFIG[event.type];
            const Icon = config.icon;

            return (
              <div
                key={event.id}
                className={cn(
                  'animate-fade-up rounded-xl border border-border bg-card p-4 border-l-4 flex gap-4',
                  config.borderColor
                )}
                style={{ animationDelay: `${index * 40}ms` }}
              >
                {/* Icon */}
                <div className={cn(
                  'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                  config.iconBg
                )}>
                  <Icon className={cn('h-5 w-5', config.iconColor)} aria-hidden="true" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{event.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 capitalize">{event.type}</p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap num">
                      {event.date}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                    {event.detail}
                  </p>

                  {/* Lab snippet */}
                  {event.type === 'lab' && event.labSnippet && (
                    <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-accent-foreground dark:text-accent-foreground bg-accent/10 px-2.5 py-1 rounded-lg">
                      <FlaskConical className="h-3 w-3" aria-hidden="true" />
                      {event.labSnippet}
                    </div>
                  )}

                  {/* Visit provider avatar */}
                  {event.type === 'visit' && event.providerInitials && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className={cn('inline-flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-bold text-primary-foreground shrink-0', event.providerColor)}>
                        {event.providerInitials}
                      </span>
                      <span className="text-xs text-muted-foreground">Provider</span>
                    </div>
                  )}

                  {/* Medication dosage badge */}
                  {event.type === 'medication' && event.dosage && (
                    <span className="mt-2 inline-flex items-center text-xs font-semibold text-primary dark:text-primary bg-primary/10 px-3 py-0.5 rounded-full">
                      {event.dosage}
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="rounded-xl border border-border bg-card p-8 text-center">
              <p className="text-sm text-muted-foreground">No events found for this filter.</p>
            </div>
          )}
        </div>
      </div>
    </PortalShell>
  );
}
