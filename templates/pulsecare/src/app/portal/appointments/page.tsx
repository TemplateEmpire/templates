/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities. */
import {
  Calendar, Video, MapPin, Clock, ChevronRight, Search, Shield,
} from 'lucide-react';
import { PortalShell } from '@/components/portal/portal-shell';
import { cn } from '@/lib/utils';

/* ── Upcoming Appointments ─────────────────────────────────────── */
const UPCOMING = [
  {
    id: 'UP-1',
    date: 'June 15, 2025',
    time: '10:00 AM',
    provider: 'Dr. Sarah Chen',
    type: 'Follow-up Visit',
    mode: 'telehealth' as const,
    duration: '30 min',
  },
  {
    id: 'UP-2',
    date: 'June 28, 2025',
    time: '2:30 PM',
    provider: 'Dr. Rachel Ng',
    type: 'Endocrinology Consult',
    mode: 'in-person' as const,
    duration: '45 min',
  },
  {
    id: 'UP-3',
    date: 'July 10, 2025',
    time: '9:00 AM',
    provider: 'Dr. Sarah Chen',
    type: 'Quarterly Diabetes Review',
    mode: 'in-person' as const,
    duration: '30 min',
  },
];

/* ── Past Appointments ─────────────────────────────────────────── */
const PAST = [
  { id: 'PA-1', date: 'Nov 28, 2024', provider: 'Dr. Sarah Chen', type: 'Quarterly Diabetes Review' },
  { id: 'PA-2', date: 'Sep 12, 2024', provider: 'Dr. Sarah Chen', type: 'Blood Pressure Follow-Up' },
  { id: 'PA-3', date: 'Aug 15, 2024', provider: 'Dr. Sarah Chen', type: 'Telehealth Consultation' },
  { id: 'PA-4', date: 'May 2, 2024', provider: 'Dr. Sarah Chen', type: 'Annual Wellness Visit' },
];

/* ── Specialties ───────────────────────────────────────────────── */
const SPECIALTIES = [
  'Internal Medicine',
  'Endocrinology',
  'Cardiology',
  'Family Medicine',
  'Ophthalmology',
  'Nephrology',
];

export default function AppointmentsPage() {
  return (
    <PortalShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="animate-fade-up">
          <h1 className="text-2xl font-bold text-foreground font-display">My Appointments</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            View upcoming visits and schedule new appointments.
          </p>
        </div>

        {/* Upcoming */}
        <div className="animate-fade-up" style={{ animationDelay: '70ms' }}>
          <h2 className="font-semibold text-foreground mb-3">Upcoming</h2>
          <div className="space-y-3">
            {UPCOMING.map((appt) => (
              <div key={appt.id} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span className="text-sm font-semibold text-foreground">{appt.date}</span>
                      <span className="text-sm text-muted-foreground">at {appt.time}</span>
                    </div>
                    <h3 className="text-base font-semibold text-foreground">{appt.provider}</h3>
                    <p className="text-sm text-muted-foreground">{appt.type}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className={cn(
                        'inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full',
                        appt.mode === 'telehealth'
                          ? 'bg-primary/10 text-primary'
                          : 'bg-[color:var(--vital-weight)]/10 text-[color:var(--vital-weight-text)]',
                      )}>
                        {appt.mode === 'telehealth' ? (
                          <Video className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <MapPin className="h-3 w-3" aria-hidden="true" />
                        )}
                        {appt.mode === 'telehealth' ? 'Telehealth' : 'In-person'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {appt.duration}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="h-9 px-3.5 rounded-lg border border-border bg-card text-sm font-medium text-foreground hover:bg-muted transition-colors">
                      Reschedule
                    </button>
                    <button className="h-9 px-3.5 rounded-lg border border-destructive/30 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Book New Appointment */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card p-5 lg:p-6"
          style={{ animationDelay: '140ms' }}
        >
          <h2 className="font-semibold text-foreground mb-4">Book New Appointment</h2>
          <div className="space-y-4">
            {/* Specialty selector */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="specialty">
                Specialty
              </label>
              <select
                id="specialty"
                className="w-full h-11 rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">Select a specialty...</option>
                {SPECIALTIES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Provider preference */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="provider">
                Provider preference (optional)
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <input
                  id="provider"
                  type="text"
                  placeholder="Search providers..."
                  className="w-full h-11 rounded-lg border border-border bg-input pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            {/* Date picker placeholder */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="date">
                Preferred date
              </label>
              <input
                id="date"
                type="date"
                className="w-full h-11 rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Shield className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Insurance verified: Aetna PPO
              </span>
              <button className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
                Search availability
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Past Appointments */}
        <div className="animate-fade-up" style={{ animationDelay: '210ms' }}>
          <h2 className="font-semibold text-foreground mb-3">Past Appointments</h2>
          <div className="rounded-xl border border-border bg-card divide-y divide-border">
            {PAST.map((appt) => (
              <div key={appt.id} className="flex items-center justify-between px-5 py-3.5">
                <div>
                  <p className="text-sm font-medium text-foreground">{appt.type}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {appt.provider} &middot; {appt.date}
                  </p>
                </div>
                <button className="text-xs text-primary font-medium hover:underline flex items-center gap-1">
                  View Summary <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
