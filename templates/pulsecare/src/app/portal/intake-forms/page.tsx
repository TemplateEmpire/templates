'use client';

/* "use client" remains because of multiple form-state useStates
   (chest-pain severity, conditional questions, lifestyle selects). The
   Motion imports previously used for variants+staggerChildren mount
   orchestration AND for two height-anim conditional reveals have been
   removed; mount stagger is driven by CSS `animate-fade-up` with inline
   `animationDelay`; the two conditional reveals fade in via
   `animate-fade-in` without a height-collapse transition. */
import { useState } from 'react';
import {
  ClipboardList, ChevronRight, Check,
  ChevronDown, Save, Send,
} from 'lucide-react';
import { PortalShell } from '@/components/portal/portal-shell';
import { cn } from '@/lib/utils';
import { ACTIVE_FORMS, COMPLETED_FORMS, STATUS_CONFIG, SYMPTOM_OPTIONS } from './intake-forms-data';

/* ── Active Forms ──────────────────────────────────────────────── */

/* ── Completed Forms ───────────────────────────────────────────── */

/* ── Symptom Options ───────────────────────────────────────────── */


export default function IntakeFormsPage() {
  /* ── Conditional form state ──────────────────────────────────── */
  const [heartDiseaseHistory, setHeartDiseaseHistory] = useState(true);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(['Chest pain']);
  const [chestPainSeverity, setChestPainSeverity] = useState(4);
  const [smokingStatus, setSmokingStatus] = useState('never');
  const [exerciseFrequency, setExerciseFrequency] = useState('3-4-week');
  const [alcoholConsumption, setAlcoholConsumption] = useState('occasional');

  const hasChestPain = selectedSymptoms.includes('Chest pain');

  /* Form progress (mock: section 1 done, section 2 partial) */
  const formProgress = 45;

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) => {
      if (symptom === 'None') return prev.includes('None') ? [] : ['None'];
      const without = prev.filter((s) => s !== 'None');
      return without.includes(symptom)
        ? without.filter((s) => s !== symptom)
        : [...without, symptom];
    });
  };

  return (
    <PortalShell>
      <div className="space-y-8">
        <div className="animate-fade-up">
          <h1 className="text-2xl font-bold text-foreground font-display">
            Pre-Visit Intake
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Complete your forms before your appointment to reduce wait time.
          </p>
        </div>

        {/* ── Active Forms ─────────────────────────────────────────── */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card"
          style={{ animationDelay: '70ms' }}
        >
          <div className="flex items-center gap-2 p-5 border-b border-border">
            <ClipboardList className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="font-semibold text-foreground text-sm">Active Forms</h2>
          </div>
          <ul className="divide-y divide-border">
            {ACTIVE_FORMS.map((form) => {
              const cfg = STATUS_CONFIG[form.status];
              const StatusIcon = cfg.icon;
              return (
                <li key={form.id} className="flex items-center gap-4 px-5 py-4">
                  <span className={cn('inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0', cfg.bg)}>
                    <StatusIcon className={cn('h-4 w-4', cfg.color)} aria-hidden="true" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{form.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{form.due}</p>
                    {form.status === 'in-progress' && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-accent transition-all"
                            style={{ width: `${form.progress}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-semibold text-accent-foreground">{form.progress}%</span>
                      </div>
                    )}
                  </div>
                  {form.status === 'not-started' && (
                    <button className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors shrink-0">
                      Start <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {form.status === 'in-progress' && (
                    <button className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-border bg-card text-foreground text-sm font-semibold hover:bg-muted transition-colors shrink-0">
                      Continue <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {form.status === 'completed' && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary shrink-0">
                      <Check className="h-3.5 w-3.5" /> Completed
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* ── Sample Form Preview ──────────────────────────────────── */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card"
          style={{ animationDelay: '140ms' }}
        >
          <div className="p-5 border-b border-border">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 className="font-semibold text-foreground">
                Annual Physical: Pre-Visit Questionnaire
              </h2>
              <span className="text-xs text-muted-foreground shrink-0">Form F-001</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${formProgress}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-primary">{formProgress}%</span>
            </div>
          </div>

          <div className="px-5 pt-4 pb-2">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Auto-filled from your records
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'Name', value: 'Eleanor Hartman' },
                { label: 'Date of Birth', value: '03/15/1962' },
                { label: 'Insurance', value: 'Aetna PPO' },
              ].map((field) => (
                <div key={field.label}>
                  <label className="text-xs text-muted-foreground">{field.label}</label>
                  <div className="mt-1 h-10 px-3 rounded-lg bg-muted/50 border border-border flex items-center text-sm text-muted-foreground">
                    {field.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="px-5 py-5 border-t border-border mt-3">
            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">1</span>
              Medical History
            </h3>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-foreground font-medium">
                  Do you have a family history of heart disease?
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    onClick={() => setHeartDiseaseHistory(true)}
                    className={cn(
                      'h-9 px-4 rounded-lg text-sm font-medium transition-colors border',
                      heartDiseaseHistory
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-muted-foreground border-border hover:bg-muted',
                    )}
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => setHeartDiseaseHistory(false)}
                    className={cn(
                      'h-9 px-4 rounded-lg text-sm font-medium transition-colors border',
                      !heartDiseaseHistory
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-muted-foreground border-border hover:bg-muted',
                    )}
                  >
                    No
                  </button>
                </div>
              </div>

              {heartDiseaseHistory && (
                <div className="animate-fade-in ml-4 pl-4 border-l-2 border-primary/20 space-y-3">
                  <p className="text-[10px] font-semibold text-primary uppercase tracking-wider">
                    Additional details required
                  </p>
                  <div>
                    <label htmlFor="intake-family-members" className="text-xs text-muted-foreground">Which family members?</label>
                    <input
                      id="intake-family-members"
                      type="text"
                      defaultValue="Father, paternal grandfather"
                      className="mt-1 w-full h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="intake-age-onset" className="text-xs text-muted-foreground">Age of onset</label>
                      <input
                        id="intake-age-onset"
                        type="text"
                        defaultValue="55"
                        className="mt-1 w-full h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      />
                    </div>
                    <div>
                      <label htmlFor="intake-condition-type" className="text-xs text-muted-foreground">Type of condition</label>
                      <input
                        id="intake-condition-type"
                        type="text"
                        defaultValue="Coronary artery disease"
                        className="mt-1 w-full h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="px-5 py-5 border-t border-border">
            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">2</span>
              Current Symptoms
            </h3>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-foreground font-medium mb-2 block">
                  Select any symptoms you are currently experiencing
                </p>
                <div className="flex flex-wrap gap-2">
                  {SYMPTOM_OPTIONS.map((symptom) => {
                    const checked = selectedSymptoms.includes(symptom);
                    return (
                      <button
                        key={symptom}
                        onClick={() => toggleSymptom(symptom)}
                        className={cn(
                          'h-9 px-3.5 rounded-lg text-sm font-medium transition-colors border',
                          checked
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card text-muted-foreground border-border hover:bg-muted',
                        )}
                      >
                        {checked && <Check className="inline h-3.5 w-3.5 mr-1.5 -mt-0.5" />}
                        {symptom}
                      </button>
                    );
                  })}
                </div>
              </div>

              {hasChestPain && (
                <div className="animate-fade-in ml-4 pl-4 border-l-2 border-primary/20 space-y-3">
                  <p className="text-[10px] font-semibold text-primary uppercase tracking-wider">
                    Chest pain details
                  </p>
                  <div>
                    <label htmlFor="intake-pain-onset" className="text-xs text-muted-foreground">When did it start?</label>
                    <input
                      id="intake-pain-onset"
                      type="text"
                      defaultValue="About 2 weeks ago"
                      className="mt-1 w-full h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                  <div>
                    <label htmlFor="intake-pain-severity" className="text-xs text-muted-foreground mb-2 block">
                      Severity (1-10): <span className="font-semibold text-foreground">{chestPainSeverity}</span>
                    </label>
                    <input
                      id="intake-pain-severity"
                      type="range"
                      min={1}
                      max={10}
                      value={chestPainSeverity}
                      onChange={(e) => setChestPainSeverity(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                    <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                      <span>1: Mild</span>
                      <span>10: Severe</span>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="intake-pain-radiation" className="text-xs text-muted-foreground">Does it radiate to other areas?</label>
                    <input
                      id="intake-pain-radiation"
                      type="text"
                      defaultValue="Occasionally to left arm"
                      className="mt-1 w-full h-10 px-3 rounded-lg bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="px-5 py-5 border-t border-border">
            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">3</span>
              Lifestyle
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="intake-smoking-status" className="text-xs text-muted-foreground mb-1 block">Smoking status</label>
                <div className="relative">
                  <select
                    id="intake-smoking-status"
                    value={smokingStatus}
                    onChange={(e) => setSmokingStatus(e.target.value)}
                    className="w-full h-10 px-3 pr-8 rounded-lg bg-background border border-border text-sm text-foreground appearance-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    <option value="never">Never smoked</option>
                    <option value="former">Former smoker</option>
                    <option value="current">Current smoker</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                </div>
              </div>
              <div>
                <label htmlFor="intake-exercise-frequency" className="text-xs text-muted-foreground mb-1 block">Exercise frequency</label>
                <div className="relative">
                  <select
                    id="intake-exercise-frequency"
                    value={exerciseFrequency}
                    onChange={(e) => setExerciseFrequency(e.target.value)}
                    className="w-full h-10 px-3 pr-8 rounded-lg bg-background border border-border text-sm text-foreground appearance-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    <option value="sedentary">Sedentary</option>
                    <option value="1-2-week">1-2 times per week</option>
                    <option value="3-4-week">3-4 times per week</option>
                    <option value="daily">Daily</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                </div>
              </div>
              <div>
                <label htmlFor="intake-alcohol-consumption" className="text-xs text-muted-foreground mb-1 block">Alcohol consumption</label>
                <div className="relative">
                  <select
                    id="intake-alcohol-consumption"
                    value={alcoholConsumption}
                    onChange={(e) => setAlcoholConsumption(e.target.value)}
                    className="w-full h-10 px-3 pr-8 rounded-lg bg-background border border-border text-sm text-foreground appearance-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    <option value="none">None</option>
                    <option value="occasional">Occasional</option>
                    <option value="moderate">Moderate</option>
                    <option value="heavy">Heavy</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          <div className="px-5 py-4 border-t border-border flex items-center justify-end gap-3">
            <button className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-border bg-card text-foreground text-sm font-semibold hover:bg-muted transition-colors">
              <Save className="h-4 w-4" aria-hidden="true" />
              Save &amp; Continue Later
            </button>
            <button className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
              <Send className="h-4 w-4" aria-hidden="true" />
              Submit
            </button>
          </div>
        </div>

        {/* ── Completed Forms ──────────────────────────────────────── */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card"
          style={{ animationDelay: '210ms' }}
        >
          <div className="flex items-center gap-2 p-5 border-b border-border">
            <Check className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="font-semibold text-foreground text-sm">Completed Forms</h2>
          </div>
          <ul className="divide-y divide-border">
            {COMPLETED_FORMS.map((form) => (
              <li key={form.id} className="flex items-center gap-4 px-5 py-3.5">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 shrink-0">
                  <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{form.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Completed {form.completedDate}</p>
                </div>
                <button className="text-xs text-primary font-medium hover:underline shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label={`View ${form.title}`}>
                  View
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </PortalShell>
  );
}
