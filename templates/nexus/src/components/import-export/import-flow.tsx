'use client';

/**
 * `ImportFlow` — top-level client component for /users/import.
 *
 * Phase 4 B4: Composes the three step components (upload → mapping →
 * preview) and a stepper progress indicator. Each step takes the previous
 * step's payload as a prop and bubbles its result back up.
 *
 * Final state shows a success summary with a link back to /users.
 */
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';
import { UploadStep } from './upload-step';
import { MappingStep } from './mapping-step';
import { PreviewStep } from './preview-step';
import type {
  ColumnMapping,
  CommitResultPayload,
  ParseResultPayload,
  ValidationReportPayload,
} from './types';

type Step = 'upload' | 'mapping' | 'preview' | 'done';

const STEPS: Array<{ id: Step; label: string }> = [
  { id: 'upload', label: '1. Upload' },
  { id: 'mapping', label: '2. Map columns' },
  { id: 'preview', label: '3. Review & commit' },
];

export function ImportFlow() {
  const { isLoading, isAuthenticated, fetchWithAuth } = useAuth();
  const [step, setStep] = useState<Step>('upload');
  const [parseResult, setParseResult] = useState<ParseResultPayload | null>(null);
  const [report, setReport] = useState<ValidationReportPayload | null>(null);
  // Mapping captured at the validate step — surfaced in the success summary
  // for the admin's benefit (not strictly required for navigation).
  const [, setMapping] = useState<ColumnMapping | null>(null);
  const [commitResult, setCommitResult] = useState<CommitResultPayload | null>(null);

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }
  if (!isAuthenticated) {
    return (
      <p role="alert" className="text-sm text-destructive">
        You must be signed in to import users.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <Stepper current={step} />

      {step === 'upload' ? (
        <UploadStep
          fetchWithAuth={fetchWithAuth}
          onParsed={(result) => {
            setParseResult(result);
            setStep('mapping');
          }}
        />
      ) : null}

      {step === 'mapping' && parseResult ? (
        <MappingStep
          parseResult={parseResult}
          fetchWithAuth={fetchWithAuth}
          onValidated={(m, r) => {
            setMapping(m);
            setReport(r);
            setStep('preview');
          }}
          onBack={() => setStep('upload')}
        />
      ) : null}

      {step === 'preview' && parseResult && report ? (
        <PreviewStep
          sessionId={parseResult.sessionId}
          report={report}
          fetchWithAuth={fetchWithAuth}
          onCommitted={(result) => {
            setCommitResult(result);
            setStep('done');
          }}
          onCancelled={() => {
            setParseResult(null);
            setReport(null);
            setStep('upload');
          }}
          onBack={() => setStep('mapping')}
        />
      ) : null}

      {step === 'done' && commitResult ? (
        <DoneStep
          result={commitResult}
          onAgain={() => {
            setParseResult(null);
            setReport(null);
            setCommitResult(null);
            setStep('upload');
          }}
        />
      ) : null}
    </div>
  );
}

function Stepper({ current }: { current: Step }) {
  // 'done' counts as past 'preview'.
  const currentIndex =
    current === 'done' ? STEPS.length - 1 : STEPS.findIndex((s) => s.id === current);

  return (
    <ol
      className="flex items-center gap-2 text-sm"
      aria-label="Import progress"
    >
      {STEPS.map((s, idx) => {
        const isActive = idx === currentIndex;
        const isComplete = idx < currentIndex || current === 'done';
        return (
          <li
            key={s.id}
            className={cn(
              'flex items-center gap-2 rounded-md border px-2 py-1',
              isActive && 'border-primary text-foreground',
              !isActive && isComplete && 'border-status-success/40 text-status-success',
              !isActive && !isComplete && 'border-border text-muted-foreground',
            )}
          >
            {isComplete && !isActive ? <CheckCircle2 className="size-3.5" /> : null}
            <span>{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function DoneStep({
  result,
  onAgain,
}: {
  result: CommitResultPayload;
  onAgain: () => void;
}) {
  return (
    <div className="space-y-5">
      <div className="rounded-md border border-status-success/40 bg-status-success/5 px-4 py-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 size-5 text-status-success" />
          <div className="space-y-1">
            <p className="font-medium">Import complete</p>
            <p className="text-sm text-muted-foreground">
              {result.inserted} user{result.inserted === 1 ? '' : 's'} added.
              {result.failed.length > 0 ? (
                <> {result.failed.length} row{result.failed.length === 1 ? '' : 's'} skipped due to race conditions.</>
              ) : null}
            </p>
          </div>
        </div>
      </div>

      {result.failed.length > 0 ? (
        <details className="rounded-md border border-border bg-muted/10 px-4 py-3 text-sm">
          <summary className="cursor-pointer font-medium">View skipped rows</summary>
          <ul className="mt-2 space-y-1">
            {result.failed.map((f) => (
              <li key={`${f.rowIndex}-${f.email}`} className="font-mono text-xs">
                Row {f.rowIndex}: {f.email} - {f.reason}
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      <div className="flex flex-wrap justify-between gap-2">
        <Button asChild variant="ghost">
          <Link href="/users">
            <ArrowLeft className="size-4" />
            Back to users
          </Link>
        </Button>
        <Button type="button" variant="outline" onClick={onAgain}>
          Import another file
        </Button>
      </div>
    </div>
  );
}
