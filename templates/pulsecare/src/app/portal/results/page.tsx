'use client';

/* "use client" remains because of the FAQ-accordion useState. The Motion
   imports previously used for variants+staggerChildren mount orchestration
   have been removed; stagger is driven by CSS `animate-fade-up` with
   inline `animationDelay`. */
import { useState } from 'react';
import Link from 'next/link';
import {
  FlaskConical, ChevronDown, ChevronUp, MessageSquare, HelpCircle,
} from 'lucide-react';
import { PortalShell } from '@/components/portal/portal-shell';
import { AIDisclosure } from '@/components/ui/ai-disclosure';
import { MOCK_LAB_RESULTS, type LabResult, type LabStatus } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

/* ── Plain-language explanations ───────────────────────────────── */
const EXPLANATIONS: Record<string, string> = {
  'LAB-001': 'Your HbA1c is 7.1%: this is slightly above the target of 7.0% for patients with diabetes. It reflects your average blood sugar over the past 3 months. The great news is this has improved significantly from 7.8% six months ago.',
  'LAB-002': 'Your fasting glucose is 118 mg/dL, slightly above the normal range of 70-99 mg/dL. This is common in patients managing diabetes and is consistent with your HbA1c. Continue following your diet and exercise plan.',
  'LAB-003': 'Your LDL ("bad") cholesterol is 94 mg/dL. This is within the optimal range of under 100 mg/dL. Your statin medication and lifestyle changes are working well to keep this in check.',
  'LAB-004': 'Your HDL ("good") cholesterol is 52 mg/dL. This is above the recommended minimum of 50 mg/dL for women. Higher HDL helps protect against heart disease.',
  'LAB-005': 'Your creatinine is 0.92 mg/dL. This is within the normal range of 0.7-1.2 mg/dL. This suggests your kidneys are filtering waste from your blood effectively.',
  'LAB-006': 'Your eGFR is 78 mL/min. This is above the 60 threshold and indicates your kidney function is in a healthy range. We will continue to monitor this regularly.',
  'LAB-007': 'Your microalbumin/creatinine ratio is 28 mg/g, just under the 30 threshold. This is a test to check for early signs of kidney damage, which is important to monitor with diabetes. Your result is reassuring.',
  'LAB-008': 'Your TSH is 6.8 mIU/L. This is above the normal range of 0.4-4.0 mIU/L, which suggests your thyroid may be underactive. Your provider may want to discuss this result and whether any treatment adjustments are needed.',
};

/* ── FAQ items ─────────────────────────────────────────────────── */
const FAQ = [
  {
    q: 'What does "reference range" mean?',
    a: 'A reference range is the set of values that is considered normal for a healthy population. Your result is compared to this range to determine if it falls within expected limits.',
  },
  {
    q: 'Why are some results flagged as "High" or "Low"?',
    a: 'A result is flagged when it falls outside the reference range. This does not always mean something is wrong; many factors like medications, diet, and time of day can affect results. Your provider will interpret these in context.',
  },
  {
    q: 'How often should I have lab work done?',
    a: 'This depends on your conditions and medications. For diabetes management, HbA1c is typically checked every 3 months. Your provider will recommend a schedule based on your individual needs.',
  },
  {
    q: 'Can I request specific tests?',
    a: 'Yes! You can message your care team through the portal to discuss any tests you would like. Your provider will determine if the test is clinically appropriate and order it if so.',
  },
];

const STATUS_CLASSES: Record<LabStatus, string> = {
  normal: 'badge-normal',
  high: 'badge-warning',
  low: 'badge-warning',
  critical: 'badge-critical',
};

const STATUS_LABELS: Record<LabStatus, string> = {
  normal: 'Normal',
  high: 'High',
  low: 'Low',
  critical: 'Critical',
};

/* ── Range bar component ───────────────────────────────────────── */
function RangeBar({ result }: { result: LabResult }) {
  // Simplified visual range bar
  const numValue = parseFloat(result.value);
  if (isNaN(numValue)) return null;

  // Determine approximate position (0-100) based on status
  let position = 50; // normal = center
  if (result.status === 'low') position = 15;
  if (result.status === 'high') position = 75;
  if (result.status === 'critical') position = 90;

  return (
    <div className="mt-3" aria-hidden="true">
      <div className="relative h-2 rounded-full bg-muted">
        {/* Normal zone */}
        <div className="absolute inset-y-0 left-[20%] right-[20%] bg-[color:var(--status-normal)]/20 rounded-full" />
        {/* Patient marker — positioned outside overflow so it's fully visible */}
        <div
          className={cn(
            'absolute top-1/2 w-4 h-4 rounded-full border-2 border-card shadow-sm',
            result.status === 'normal' ? 'bg-[color:var(--status-normal)]' : result.status === 'critical' ? 'bg-[color:var(--status-critical)]' : 'bg-[color:var(--status-warning)]',
          )}
          style={{ left: `${position}%`, transform: 'translate(-50%, -50%)' }}
        />
      </div>
      <div className="flex justify-between mt-2 text-xs text-muted-foreground">
        <span>Low</span>
        <span>Normal</span>
        <span>High</span>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  return (
    <PortalShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="animate-fade-up flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-foreground font-display">Lab Results</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Your recent test results with plain-language explanations.
            </p>
          </div>
          <Link
            href="/portal/messages/"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            Message my doctor
          </Link>
        </div>

        {/* AI Disclosure — EU AI Act Art. 52 requirement */}
        <AIDisclosure
          variant="notice"
          message="Plain-language explanations below are generated by an AI model to help you understand your results. They are not medical advice. Always discuss your results with your care team before making any health decisions."
          className="animate-fade-up"
        />

        {/* Lab Results */}
        <div
          className="animate-fade-up space-y-4"
          style={{ animationDelay: '70ms' }}
        >
          {MOCK_LAB_RESULTS.map((result) => (
            <div key={result.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-full bg-[color:var(--vital-spo2)]/10 shrink-0">
                    <FlaskConical className="h-4 w-4 text-[color:var(--vital-spo2-text)]" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">{result.test}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Tested: {result.date} &middot; Ref: {result.referenceRange}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-lg font-bold text-foreground num">{result.value}</span>
                  <span className="text-xs text-muted-foreground ml-1">{result.unit}</span>
                  <div className="mt-1">
                    <span className={cn('inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full', STATUS_CLASSES[result.status])}>
                      {STATUS_LABELS[result.status]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Plain-language explanation */}
              {EXPLANATIONS[result.id] && (
                <div className="mt-3 p-3 rounded-lg bg-muted/50 border border-border/50">
                  <p className="text-sm text-foreground leading-relaxed">
                    {EXPLANATIONS[result.id]}
                  </p>
                </div>
              )}

              {/* Range bar */}
              <RangeBar result={result} />
            </div>
          ))}
        </div>

        {/* Message CTA */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card p-5 text-center"
          style={{ animationDelay: '140ms' }}
        >
          <p className="text-sm text-muted-foreground mb-3">
            Have questions about your results?
          </p>
          <Link
            href="/portal/messages/"
            className="inline-flex items-center gap-2 h-10 px-5 rounded-lg border border-border bg-card text-foreground text-sm font-semibold hover:bg-muted transition-colors"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            Message my doctor about these results
          </Link>
        </div>

        {/* FAQ Section */}
        <div className="animate-fade-up" style={{ animationDelay: '210ms' }}>
          <div className="flex items-center gap-2 mb-3">
            <HelpCircle className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="font-semibold text-foreground">What do my results mean?</h2>
          </div>
          <div className="rounded-xl border border-border bg-card divide-y divide-border">
            {FAQ.map((item, i) => (
              <div key={i}>
                <button
                  onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left text-sm font-medium text-foreground hover:bg-muted/50 transition-colors min-h-[44px]"
                  aria-expanded={faqOpen === i}
                  aria-controls={`faq-panel-${i}`}
                >
                  {item.q}
                  {faqOpen === i ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                  )}
                </button>
                {faqOpen === i && (
                  <div id={`faq-panel-${i}`} className="px-5 pb-4">
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
