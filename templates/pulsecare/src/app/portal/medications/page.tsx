/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities. */
import {
  Pill, RefreshCw, AlertTriangle, MapPin, User, Clock,
} from 'lucide-react';
import { PortalShell } from '@/components/portal/portal-shell';
import { cn } from '@/lib/utils';

/* ── Current Medications ───────────────────────────────────────── */
interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  prescriber: string;
  lastFilled: string;
  refillsRemaining: number;
}

const MEDICATIONS: Medication[] = [
  {
    id: 'MED-1',
    name: 'Metformin',
    dosage: '1500mg ER',
    frequency: 'Once daily with dinner',
    prescriber: 'Dr. Sarah Chen',
    lastFilled: 'May 15, 2025',
    refillsRemaining: 3,
  },
  {
    id: 'MED-2',
    name: 'Lisinopril',
    dosage: '10mg',
    frequency: 'Once daily morning',
    prescriber: 'Dr. Sarah Chen',
    lastFilled: 'May 1, 2025',
    refillsRemaining: 5,
  },
  {
    id: 'MED-3',
    name: 'Atorvastatin',
    dosage: '20mg',
    frequency: 'Once daily at bedtime',
    prescriber: 'Dr. Sarah Chen',
    lastFilled: 'Apr 20, 2025',
    refillsRemaining: 2,
  },
  {
    id: 'MED-4',
    name: 'Metoprolol',
    dosage: '25mg',
    frequency: 'Twice daily',
    prescriber: 'Dr. Sarah Chen',
    lastFilled: 'May 10, 2025',
    refillsRemaining: 4,
  },
];

/* ── Allergies ─────────────────────────────────────────────────── */
interface Allergy {
  name: string;
  severity: 'Severe' | 'Moderate' | 'Mild';
}

const ALLERGIES: Allergy[] = [
  { name: 'Penicillin', severity: 'Severe' },
  { name: 'Sulfa drugs', severity: 'Moderate' },
  { name: 'Latex', severity: 'Mild' },
];

/* ── Medication History ────────────────────────────────────────── */
interface PastMedication {
  id: string;
  name: string;
  dosage: string;
  discontinuedDate: string;
  reason: string;
}

const PAST_MEDICATIONS: PastMedication[] = [
  {
    id: 'PAST-1',
    name: 'Glipizide',
    dosage: '5mg',
    discontinuedDate: 'Feb 2025',
    reason: 'Switched to Metformin ER',
  },
  {
    id: 'PAST-2',
    name: 'Amlodipine',
    dosage: '5mg',
    discontinuedDate: 'Nov 2024',
    reason: 'BP well controlled on Lisinopril alone',
  },
  {
    id: 'PAST-3',
    name: 'Omeprazole',
    dosage: '20mg',
    discontinuedDate: 'Aug 2024',
    reason: '8-week course for GERD',
  },
];

const SEVERITY_CLASSES: Record<string, string> = {
  Severe: 'bg-[color:var(--status-critical)]/10 text-[color:var(--status-critical)] border border-[color:var(--status-critical)]/25',
  Moderate: 'bg-[color:var(--status-warning)]/10 text-[color:var(--status-warning)] border border-[color:var(--status-warning)]/25',
  Mild: 'bg-muted text-muted-foreground border border-border',
};

export default function MedicationsPage() {
  return (
    <PortalShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="animate-fade-up">
          <h1 className="text-2xl font-bold text-foreground font-display">Medications</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Your current prescriptions, allergies, and pharmacy information.
          </p>
        </div>

        {/* Current Medications */}
        <div className="animate-fade-up" style={{ animationDelay: '70ms' }}>
          <h2 className="font-semibold text-foreground mb-3">Current Medications</h2>
          <div className="space-y-3">
            {MEDICATIONS.map((med) => (
              <div key={med.id} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-full bg-[color:var(--vital-bp)]/10 shrink-0">
                      <Pill className="h-4 w-4 text-[color:var(--vital-bp)]" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        {med.name} <span className="font-normal text-muted-foreground">{med.dosage}</span>
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {med.frequency}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                        <User className="h-3 w-3" aria-hidden="true" />
                        Prescribed by {med.prescriber}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span>Last filled: {med.lastFilled}</span>
                        <span>Refills remaining: <strong className="text-foreground">{med.refillsRemaining}</strong></span>
                      </div>
                    </div>
                  </div>
                  <button className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-border bg-card text-sm font-medium text-foreground hover:bg-muted transition-colors shrink-0">
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Request Refill
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Allergies */}
        <div className="animate-fade-up" style={{ animationDelay: '140ms' }}>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-[color:var(--status-critical)]" aria-hidden="true" />
            <h2 className="font-semibold text-foreground">Allergies</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {ALLERGIES.map((allergy) => (
              <span
                key={allergy.name}
                className={cn(
                  'inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full',
                  SEVERITY_CLASSES[allergy.severity],
                )}
              >
                {allergy.name}
                <span className="text-[10px] opacity-75">({allergy.severity})</span>
              </span>
            ))}
          </div>
        </div>

        {/* Medication History */}
        <div className="animate-fade-up" style={{ animationDelay: '210ms' }}>
          <h2 className="font-semibold text-foreground mb-3">Medication History</h2>
          <div className="space-y-3">
            {PAST_MEDICATIONS.map((med) => (
              <div key={med.id} className="rounded-xl border border-border bg-card p-4 flex items-start gap-3 opacity-75">
                <span className="mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-full bg-muted shrink-0">
                  <Pill className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                </span>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-foreground">
                    {med.name} <span className="font-normal text-muted-foreground">{med.dosage}</span>
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Discontinued {med.discontinuedDate}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Reason: {med.reason}
                  </p>
                </div>
                <span className="inline-flex items-center text-[10px] font-semibold px-2.5 py-1 rounded-full bg-muted text-muted-foreground shrink-0">
                  Discontinued
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Pharmacy */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card p-5"
          style={{ animationDelay: '280ms' }}
        >
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="font-semibold text-foreground text-sm">Preferred Pharmacy</h2>
          </div>
          <p className="text-sm text-foreground">Metro Pharmacy</p>
          <p className="text-xs text-muted-foreground mt-0.5">456 Main St, Springfield, CA 94103</p>
          <p className="text-xs text-muted-foreground mt-0.5">Phone: (415) 533-0199</p>
        </div>
      </div>
    </PortalShell>
  );
}
