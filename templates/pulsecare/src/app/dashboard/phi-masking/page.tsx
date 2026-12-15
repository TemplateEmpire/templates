'use client';

import { useState, useRef } from 'react';
import { Shield, ShieldOff, Eye } from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { MOCK_PHI_PATIENTS, type PhiPatient } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { SITE_CONFIG } from '@/config/site';

const STATUS_STYLES: Record<string, string> = {
  active:   'bg-[color:var(--status-normal)]/10 text-[color:var(--status-normal)]',
  inactive: 'bg-muted text-muted-foreground',
  critical: 'bg-[color:var(--status-critical)]/10 text-[color:var(--status-critical)]',
};

type FieldKey = string; // `${patientId}-${fieldName}`

export default function PhiMaskingPage() {
  const [phiEnabled, setPhiEnabled] = useState(true);
  const [revealed, setRevealed] = useState<Set<FieldKey>>(new Set());
  const timerRefs = useRef<Map<FieldKey, ReturnType<typeof setTimeout>>>(new Map());

  function revealField(key: FieldKey) {
    if (!phiEnabled) return;
    if (timerRefs.current.has(key)) {
      clearTimeout(timerRefs.current.get(key)!);
    }
    setRevealed((prev) => new Set([...prev, key]));
    const timer = setTimeout(() => {
      setRevealed((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
      timerRefs.current.delete(key);
    }, 3000);
    timerRefs.current.set(key, timer);
  }

  function PhiField({ id, value, mask }: { id: FieldKey; value: string; mask: string }) {
    const isBlurred = phiEnabled && !revealed.has(id);
    return (
      <button
        onClick={() => revealField(id)}
        disabled={!phiEnabled}
        className={cn(
          'text-left font-medium transition-all duration-300 rounded',
          phiEnabled ? 'cursor-pointer hover:bg-muted/50 px-1 -mx-1' : 'cursor-default'
        )}
        aria-label={isBlurred ? `Click to temporarily reveal (${mask})` : value}
        title={phiEnabled ? 'Click to reveal for 3 seconds' : undefined}
      >
        <span
          className={cn(
            'inline-block transition-all duration-300',
            isBlurred && 'blur-sm select-none'
          )}
          aria-hidden={isBlurred}
        >
          {value}
        </span>
        {isBlurred && (
          <span className="sr-only">{mask}</span>
        )}
      </button>
    );
  }

  return (
    <DashboardShell title="PHI Security Demo">
      <div className="space-y-6">
        {/* Screen reader announcement for PHI state changes */}
        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {phiEnabled ? 'PHI protection is enabled. Patient identifiers are masked.' : 'PHI protection is disabled. All patient data is visible.'}
        </div>
        {/* Info banner */}
        <div className="flex items-start gap-3 rounded-xl border border-[color:var(--vital-spo2)]/30 bg-[color:var(--vital-spo2)]/5 p-4">
          <Shield className="h-5 w-5 text-[color:var(--vital-spo2)] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm text-foreground">
            <span className="font-semibold">HIPAA-compliant PHI masking demo.</span>{' '}
            This demonstrates how {SITE_CONFIG.name} protects Protected Health Information. In production, role-based access controls determine visibility. Individual fields can be temporarily revealed for authorized review.
          </p>
        </div>

        {/* Master toggle */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {phiEnabled
                ? <Shield className="h-6 w-6 text-[color:var(--status-normal)]" aria-hidden="true" />
                : <ShieldOff className="h-6 w-6 text-[color:var(--status-critical)]" aria-hidden="true" />
              }
              <div>
                <p className="font-semibold text-foreground">PHI Protection</p>
                <p className="text-sm text-muted-foreground">
                  {phiEnabled
                    ? 'Patient identifiers are masked. Click any field to reveal for 3 seconds.'
                    : 'All patient data is visible. PHI protection is disabled.'}
                </p>
              </div>
            </div>

            {/* Toggle switch */}
            <button
              role="switch"
              aria-checked={phiEnabled}
              onClick={() => {
                setPhiEnabled((v) => !v);
                setRevealed(new Set());
              }}
              className={cn(
                'relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0',
                phiEnabled
                  ? 'bg-[color:var(--status-normal)]'
                  : 'bg-[color:var(--status-critical)]'
              )}
              aria-label={phiEnabled ? 'Disable PHI protection' : 'Enable PHI protection'}
            >
              <span
                className={cn(
                  'inline-block h-6 w-6 rounded-full bg-white shadow-md transition-transform',
                  phiEnabled ? 'translate-x-7' : 'translate-x-1'
                )}
              />
            </button>
          </div>

          {phiEnabled && (
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Click any masked field to temporarily reveal it for 3 seconds.
            </p>
          )}
        </div>

        {/* Patient data table */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="p-5 border-b border-border">
            <h2 className="font-semibold text-foreground text-base">Patient Records</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {MOCK_PHI_PATIENTS.length} patients · PHI fields: Name, DOB, MRN, Address
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm" aria-label="Patient PHI data table">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Date of Birth</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">MRN</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground hidden md:table-cell">Address</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Condition</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {MOCK_PHI_PATIENTS.map((patient: PhiPatient) => (
                  <tr key={patient.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-5 py-4">
                      <PhiField
                        id={`${patient.id}-name`}
                        value={patient.name}
                        mask="●●●●● ●●●●●●●"
                      />
                    </td>
                    <td className="px-4 py-4 num text-foreground/80">
                      <PhiField
                        id={`${patient.id}-dob`}
                        value={patient.dob}
                        mask="●●/●●/●●●●"
                      />
                    </td>
                    <td className="px-4 py-4 num text-foreground/80">
                      <PhiField
                        id={`${patient.id}-mrn`}
                        value={patient.mrn}
                        mask="MRN-●●●●"
                      />
                    </td>
                    <td className="px-4 py-4 text-foreground/80 hidden md:table-cell max-w-[200px]">
                      <PhiField
                        id={`${patient.id}-address`}
                        value={patient.address}
                        mask="[Protected]"
                      />
                    </td>
                    <td className="px-4 py-4 text-foreground/80 text-xs">{patient.condition}</td>
                    <td className="px-4 py-4">
                      <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold capitalize', STATUS_STYLES[patient.status])}>
                        {patient.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Legend */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm font-semibold text-[color:var(--status-normal)] mb-1 flex items-center gap-1.5">
              <Shield className="h-4 w-4" aria-hidden="true" /> PHI Protection ON
            </p>
            <p className="text-xs text-muted-foreground">Identifiers blurred by default. Authorized users can click to reveal individual fields for 3 seconds for clinical reference.</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm font-semibold text-[color:var(--status-critical)] mb-1 flex items-center gap-1.5">
              <ShieldOff className="h-4 w-4" aria-hidden="true" /> PHI Protection OFF
            </p>
            <p className="text-xs text-muted-foreground">All data visible. For demo purposes only: in production this state requires elevated permissions and creates an audit log entry.</p>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
