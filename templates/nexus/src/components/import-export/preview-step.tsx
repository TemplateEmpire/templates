'use client';

/**
 * Preview step (3 of 3) of the CSV import flow — Phase 4 B4.
 *
 * Shows the validation report from the validate step in three tabs:
 *   - Valid (N)       — first 50 valid rows ready to commit
 *   - Invalid (N)     — rows with field-level errors
 *   - Duplicates (N)  — rows whose email is duplicated within the batch or
 *                       already exists in the users table
 *
 * Admin chooses to commit only the valid rows (the spec USP — validation
 * preview before commit) or cancel the entire import.
 */
import { useCallback, useState } from 'react';
import { CheckCircle2, AlertTriangle, Copy, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { CommitResultPayload, ValidationReportPayload } from './types';

interface PreviewStepProps {
  sessionId: string;
  report: ValidationReportPayload;
  fetchWithAuth: (url: string, init?: RequestInit) => Promise<Response>;
  onCommitted: (result: CommitResultPayload) => void;
  onCancelled: () => void;
  onBack: () => void;
}

export function PreviewStep(props: PreviewStepProps) {
  const [busy, setBusy] = useState<'commit' | 'cancel' | null>(null);
  const { report } = props;

  const commit = useCallback(async () => {
    if (report.validRows === 0) {
      toast.error('No valid rows to commit');
      return;
    }
    setBusy('commit');
    try {
      const res = await props.fetchWithAuth('/api/admin/users/import/commit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: props.sessionId }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as
          | { error?: { message?: string } }
          | null;
        toast.error('Commit failed', {
          description: j?.error?.message ?? `HTTP ${res.status}`,
        });
        return;
      }
      const json = (await res.json()) as { data: CommitResultPayload };
      props.onCommitted(json.data);
    } finally {
      setBusy(null);
    }
  }, [props, report.validRows]);

  const cancel = useCallback(async () => {
    setBusy('cancel');
    try {
      const res = await props.fetchWithAuth('/api/admin/users/import/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: props.sessionId }),
      });
      if (!res.ok) {
        toast.error('Cancel failed');
        return;
      }
      props.onCancelled();
    } finally {
      setBusy(null);
    }
  }, [props]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat
          label="Valid rows"
          value={report.validRows}
          icon={<CheckCircle2 className="size-4 text-status-success" />}
          tone="positive"
        />
        <Stat
          label="Invalid rows"
          value={report.invalidRows}
          icon={<AlertTriangle className="size-4 text-warning" />}
          tone={report.invalidRows > 0 ? 'warn' : 'neutral'}
        />
        <Stat
          label="Duplicates"
          value={report.duplicates.length}
          icon={<Copy className="size-4 text-warning" />}
          tone={report.duplicates.length > 0 ? 'warn' : 'neutral'}
        />
      </div>

      <Tabs defaultValue="valid">
        <TabsList>
          <TabsTrigger value="valid">Valid ({report.validRows})</TabsTrigger>
          <TabsTrigger value="invalid">Invalid ({report.invalidRows})</TabsTrigger>
          <TabsTrigger value="duplicates">Duplicates ({report.duplicates.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="valid">
          {report.validPreview.length === 0 ? (
            <EmptyState message="No valid rows to commit." />
          ) : (
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <Th>Row</Th>
                    <Th>Name</Th>
                    <Th>Email</Th>
                    <Th>Role</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {report.validPreview.map((row) => (
                    <tr key={row.rowIndex} className="border-t border-border">
                      <Td muted>{row.rowIndex}</Td>
                      <Td>{row.name}</Td>
                      <Td>{row.email}</Td>
                      <Td>{row.role}</Td>
                      <Td>{row.status}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {report.validRows > report.validPreview.length ? (
                <p className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
                  Showing first {report.validPreview.length} of {report.validRows} valid rows.
                  All will be committed if you continue.
                </p>
              ) : null}
            </div>
          )}
        </TabsContent>

        <TabsContent value="invalid">
          {report.errors.length === 0 ? (
            <EmptyState message="No invalid rows: every row passed validation." />
          ) : (
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <Th>Row</Th>
                    <Th>Field</Th>
                    <Th>Value</Th>
                    <Th>Reason</Th>
                  </tr>
                </thead>
                <tbody>
                  {report.errors.map((err, idx) => (
                    <tr key={`${err.rowIndex}-${err.field}-${idx}`} className="border-t border-border">
                      <Td muted>{err.rowIndex}</Td>
                      <Td>{err.field}</Td>
                      <Td muted>{err.value || <em>(empty)</em>}</Td>
                      <Td>{err.message}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="duplicates">
          {report.duplicates.length === 0 ? (
            <EmptyState message="No duplicate emails detected." />
          ) : (
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <Th>Row</Th>
                    <Th>Email</Th>
                    <Th>Reason</Th>
                  </tr>
                </thead>
                <tbody>
                  {report.duplicates.map((d) => (
                    <tr key={`${d.rowIndex}-${d.email}`} className="border-t border-border">
                      <Td muted>{d.rowIndex}</Td>
                      <Td>{d.email}</Td>
                      <Td>
                        {d.reason === 'duplicate_in_batch'
                          ? 'Email appears more than once in the CSV'
                          : 'Email already exists in the users table'}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <div className="flex flex-wrap justify-between gap-2">
        <Button type="button" variant="ghost" onClick={props.onBack} disabled={busy !== null}>
          Back
        </Button>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void cancel()}
            disabled={busy !== null}
          >
            {busy === 'cancel' ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Cancelling…
              </>
            ) : (
              'Cancel import'
            )}
          </Button>
          <Button
            type="button"
            onClick={() => void commit()}
            disabled={busy !== null || report.validRows === 0}
          >
            {busy === 'commit' ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Committing…
              </>
            ) : (
              `Commit ${report.validRows} row${report.validRows === 1 ? '' : 's'}`
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

interface StatProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: 'positive' | 'warn' | 'neutral';
}

function Stat(props: StatProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 rounded-md border px-3 py-2',
        props.tone === 'positive' && 'border-status-success/40 bg-status-success/5',
        props.tone === 'warn' && 'border-warning/40 bg-warning/5',
        props.tone === 'neutral' && 'border-border bg-muted/10',
      )}
    >
      <div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{props.label}</p>
        <p className="text-2xl font-semibold tabular-nums">{props.value.toLocaleString()}</p>
      </div>
      {props.icon}
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">{children}</th>;
}

function Td({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <td className={cn('px-3 py-2', muted && 'text-muted-foreground')}>
      {children}
    </td>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-md border border-dashed border-border bg-muted/10 px-4 py-8 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}
