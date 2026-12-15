/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities. */
import {
  Video, Monitor, Mic, Wifi, Volume2,
  CheckCircle, Circle, Clock, ExternalLink,
  Smartphone, Share2, FileText,
} from 'lucide-react';
import { PortalShell } from '@/components/portal/portal-shell';
import { cn } from '@/lib/utils';

/* ── Data ────────────────────────────────────────────────────────── */

const PRE_VISIT_CHECKLIST = [
  { id: 'cam', label: 'Camera working', checked: true, icon: Video },
  { id: 'mic', label: 'Microphone working', checked: true, icon: Mic },
  { id: 'net', label: 'Internet connection stable', checked: true, icon: Wifi },
  { id: 'env', label: 'Quiet environment', checked: false, icon: Volume2 },
];

const HOW_IT_WORKS = [
  {
    step: 1,
    title: 'Join from any device',
    description: 'No app download needed: works in your browser on desktop, tablet, or phone.',
    icon: Smartphone,
  },
  {
    step: 2,
    title: 'See your doctor face-to-face',
    description: 'HD video with screen sharing for reviewing results together in real time.',
    icon: Share2,
  },
  {
    step: 3,
    title: 'Get your summary',
    description: 'Post-visit notes and prescriptions sent automatically to your portal.',
    icon: FileText,
  },
];

const PAST_VISITS = [
  {
    id: 'tv-1',
    date: 'May 20, 2025',
    provider: 'Dr. Sarah Chen',
    duration: '22 min',
    summary: 'Diabetes follow-up: medication review and lab discussion.',
  },
  {
    id: 'tv-2',
    date: 'Apr 8, 2025',
    provider: 'Dr. Sarah Chen',
    duration: '18 min',
    summary: 'Blood pressure check-in: readings stable, continue current regimen.',
  },
  {
    id: 'tv-3',
    date: 'Feb 14, 2025',
    provider: 'Dr. James Park',
    duration: '15 min',
    summary: 'Prescription refill: Metformin and Lisinopril renewed for 90 days.',
  },
];

/* ── Component ───────────────────────────────────────────────────── */

export default function TelehealthPage() {
  return (
    <PortalShell>
      <div className="space-y-6">
        <h1 className="text-xl font-semibold text-foreground">Telehealth</h1>
        {/* Upcoming visit card */}
        <div className="animate-fade-up rounded-xl border border-primary/30 bg-primary/5 p-6">
          <div className="flex items-start gap-4 flex-wrap">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
              <Video className="h-6 w-6 text-primary" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-semibold text-foreground text-base">Upcoming Telehealth Visit</h2>
              <p className="text-sm text-foreground mt-1">Dr. Sarah Chen: Follow-up Visit</p>
              <div className="flex items-center gap-2 mt-1.5">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                <span className="text-sm text-muted-foreground">June 15, 2025 at 10:00 AM</span>
              </div>

              {/* Pre-visit checklist */}
              <div className="mt-4 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Pre-visit checklist
                </p>
                <ul className="space-y-1.5">
                  {PRE_VISIT_CHECKLIST.map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <li key={item.id} className="flex items-center gap-2.5 text-sm">
                        {item.checked ? (
                          <CheckCircle className="h-4 w-4 text-severity-success shrink-0" aria-hidden="true" />
                        ) : (
                          <Circle className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
                        )}
                        <ItemIcon className="h-3.5 w-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                        <span className={cn(
                          item.checked ? 'text-foreground' : 'text-muted-foreground'
                        )}>
                          {item.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="flex items-center gap-3 mt-5 flex-wrap">
                <button className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
                  <Video className="h-4 w-4" aria-hidden="true" />
                  Join Visit
                </button>
                <button className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:bg-muted transition-colors">
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  Test your setup
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* How telehealth works */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="font-semibold text-foreground text-base mb-5">How Telehealth Works</h2>
          <div className="grid sm:grid-cols-3 gap-5">
            {HOW_IT_WORKS.map((item) => {
              const StepIcon = item.icon;
              return (
                <div
                  key={item.step}
                  className="animate-fade-up text-center"
                  style={{ animationDelay: `${item.step * 80}ms` }}
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <StepIcon className="h-5 w-5 text-primary" aria-hidden="true" />
                  </div>
                  <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-bold text-muted-foreground mb-2">
                    {item.step}
                  </div>
                  <h3 className="text-sm font-semibold text-foreground mb-1">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Past telehealth visits */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="p-5 border-b border-border">
            <h2 className="font-semibold text-foreground text-base">Past Telehealth Visits</h2>
          </div>
          <ul className="divide-y divide-border">
            {PAST_VISITS.map((visit) => (
              <li key={visit.id} className="flex items-center gap-4 px-5 py-4">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                  <Video className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <p className="text-sm font-medium text-foreground">{visit.provider}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{visit.summary}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-muted-foreground num">{visit.date}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{visit.duration}</p>
                    </div>
                  </div>
                </div>
                <button className="flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors min-h-[44px]">
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  View Summary
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Technical requirements */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground text-sm mb-3">Technical Requirements</h2>
          <ul className="grid sm:grid-cols-2 gap-2">
            {[
              'Modern browser (Chrome, Firefox, Safari, Edge)',
              'Webcam',
              'Microphone',
              'Stable internet (minimum 1.5 Mbps)',
            ].map((req) => (
              <li key={req} className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle className="h-3.5 w-3.5 text-severity-success shrink-0" aria-hidden="true" />
                {req}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </PortalShell>
  );
}
