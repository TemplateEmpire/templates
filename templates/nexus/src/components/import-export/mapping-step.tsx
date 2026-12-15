'use client';

/**
 * Mapping step (2 of 3) of the CSV import flow — Phase 4 B4.
 *
 * Admin maps each User field to a CSV column via dropdowns. Required fields:
 * name, email, role. `status` is optional (defaults to `pending`).
 *
 * Auto-mapping: on mount, each field is matched against the CSV headers via
 * a normalised string compare (lowercased, non-alphanum stripped). So
 * "Email Address" auto-maps to `email`, "Full Name" to `name`, etc. Admin
 * can override.
 */
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { ColumnMapping, ParseResultPayload, ValidationReportPayload } from './types';

interface MappingStepProps {
  parseResult: ParseResultPayload;
  fetchWithAuth: (url: string, init?: RequestInit) => Promise<Response>;
  onValidated: (mapping: ColumnMapping, report: ValidationReportPayload) => void;
  onBack: () => void;
}

const FIELDS: Array<{
  key: keyof ColumnMapping;
  label: string;
  required: boolean;
  hint: string;
}> = [
  { key: 'name', label: 'Name', required: true, hint: 'required · max 200 chars' },
  { key: 'email', label: 'Email', required: true, hint: 'required · email format' },
  { key: 'role', label: 'Role', required: true, hint: 'required · admin / editor / viewer' },
  { key: 'status', label: 'Status', required: false, hint: 'optional · active / pending / suspended' },
];

const NONE = '__none__';

function normalise(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function autoMap(headers: string[]): ColumnMapping {
  const headerByNorm = new Map<string, string>();
  for (const h of headers) headerByNorm.set(normalise(h), h);

  const pick = (candidates: readonly string[]): string => {
    for (const c of candidates) {
      const match = headerByNorm.get(c);
      if (match) return match;
    }
    return '';
  };

  return {
    name: pick(['name', 'fullname', 'displayname']),
    email: pick(['email', 'emailaddress', 'mail']),
    role: pick(['role', 'rolename', 'permission']),
    status: pick(['status', 'state']) || undefined,
  };
}

export function MappingStep(props: MappingStepProps) {
  // Initial auto-mapping computed once from the parseResult headers. The
  // parent only mounts this step once per import session (back-arrow returns
  // to the upload step which unmounts us), so a one-shot initialiser is
  // correct — no useEffect re-sync needed.
  const initial = useMemo(
    () => autoMap(props.parseResult.headers),
    [props.parseResult.headers],
  );
  const [mapping, setMapping] = useState<ColumnMapping>(initial);
  const [busy, setBusy] = useState(false);

  const updateField = (key: keyof ColumnMapping, value: string) => {
    setMapping((prev) => ({
      ...prev,
      [key]: value === NONE ? undefined : value,
    }));
  };

  const allRequiredSet = mapping.name && mapping.email && mapping.role;

  const submit = async () => {
    if (!allRequiredSet) {
      toast.error('Map all required fields before continuing');
      return;
    }
    setBusy(true);
    try {
      const res = await props.fetchWithAuth('/api/admin/users/import/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: props.parseResult.sessionId,
          columnMapping: {
            name: mapping.name,
            email: mapping.email,
            role: mapping.role,
            ...(mapping.status ? { status: mapping.status } : {}),
          },
        }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as
          | { error?: { message?: string } }
          | null;
        toast.error('Validation failed', {
          description: j?.error?.message ?? `HTTP ${res.status}`,
        });
        return;
      }
      const json = (await res.json()) as { data: ValidationReportPayload };
      props.onValidated(
        {
          name: mapping.name!,
          email: mapping.email!,
          role: mapping.role!,
          ...(mapping.status ? { status: mapping.status } : {}),
        },
        json.data,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted-foreground">
          Match each user field to a column from your CSV. We&apos;ve
          auto-mapped where the names line up; adjust as needed.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Detected {props.parseResult.totalRows.toLocaleString()} data rows ·{' '}
          {props.parseResult.headers.length} columns
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {FIELDS.map((field) => {
          const selected =
            field.key === 'status'
              ? (mapping.status ?? NONE)
              : (mapping[field.key] || '');
          return (
            <div key={field.key} className="space-y-2">
              <Label htmlFor={`map-${field.key}`} className="flex items-center gap-2">
                <span className="font-medium">{field.label}</span>
                {field.required ? (
                  <span className="text-xs text-destructive">*required</span>
                ) : (
                  <span className="text-xs text-muted-foreground">optional</span>
                )}
              </Label>
              <select
                id={`map-${field.key}`}
                value={selected || (field.required ? '' : NONE)}
                onChange={(e) => updateField(field.key, e.target.value)}
                className={cn(
                  'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors',
                  'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
                  'disabled:cursor-not-allowed disabled:opacity-50',
                )}
              >
                {field.required ? (
                  <option value="" disabled>
                    {`Select a column for ${field.label.toLowerCase()}`}
                  </option>
                ) : (
                  <option value={NONE}>(none)</option>
                )}
                {props.parseResult.headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">{field.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="flex justify-between">
        <Button type="button" variant="ghost" onClick={props.onBack} disabled={busy}>
          Back
        </Button>
        <Button type="button" onClick={() => void submit()} disabled={busy || !allRequiredSet}>
          {busy ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Validating…
            </>
          ) : (
            'Validate'
          )}
        </Button>
      </div>
    </div>
  );
}
