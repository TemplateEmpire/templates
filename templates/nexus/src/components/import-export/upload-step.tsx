'use client';

/**
 * Upload step (1 of 3) of the CSV import flow — Phase 4 B4.
 *
 * Posts a CSV file to /api/uploads via fetchWithAuth so the Bearer token
 * rides along (the shared FileUpload component uses bare fetch for cookie
 * sessions, which Admin Dashboard doesn't use). Once the upload returns, calls the
 * /import/parse endpoint to extract headers + sample rows for the next step.
 *
 * Why not reuse <FileUpload>: Admin Dashboard's auth is Bearer-token; the existing
 * FileUpload primitive uses bare fetch and assumes cookie sessions. Building
 * a small inline dropzone here keeps the abstraction pure — a future B-pass
 * can lift this back into the shared primitive when FileUpload gains a
 * `fetchOverride` prop.
 */
import { useCallback, useRef, useState } from 'react';
import { Loader2, UploadCloud } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ParseResultPayload } from './types';

interface UploadStepProps {
  fetchWithAuth: (url: string, init?: RequestInit) => Promise<Response>;
  onParsed: (result: ParseResultPayload) => void;
}

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB — see spec scope.

export function UploadStep(props: UploadStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [filename, setFilename] = useState<string | null>(null);

  const upload = useCallback(
    async (file: File) => {
      if (file.size > MAX_BYTES) {
        setErrorMessage(`File exceeds the ${(MAX_BYTES / 1024 / 1024).toFixed(0)}MB limit`);
        return;
      }
      if (!file.name.toLowerCase().endsWith('.csv')) {
        setErrorMessage('File must be a .csv');
        return;
      }
      setBusy(true);
      setErrorMessage(null);
      setFilename(file.name);

      try {
        const formData = new FormData();
        formData.append('file', file);
        const uploadRes = await props.fetchWithAuth('/api/uploads', {
          method: 'POST',
          body: formData,
        });
        if (!uploadRes.ok) {
          const j = (await uploadRes.json().catch(() => null)) as
            | { error?: { message?: string } }
            | null;
          setErrorMessage(j?.error?.message ?? `Upload failed (HTTP ${uploadRes.status})`);
          return;
        }
        const uploaded = (await uploadRes.json()) as {
          data: { id: string };
        };

        const parseRes = await props.fetchWithAuth('/api/admin/users/import/parse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ uploadId: uploaded.data.id, entityType: 'users' }),
        });
        if (!parseRes.ok) {
          const j = (await parseRes.json().catch(() => null)) as
            | { error?: { message?: string } }
            | null;
          setErrorMessage(j?.error?.message ?? `Parse failed (HTTP ${parseRes.status})`);
          return;
        }
        const parsed = (await parseRes.json()) as { data: ParseResultPayload };
        props.onParsed(parsed.data);
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Upload failed');
      } finally {
        setBusy(false);
      }
    },
    [props],
  );

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
        }}
        onDrop={(e) => {
          e.preventDefault();
          if (busy) return;
          const file = e.dataTransfer.files[0];
          if (file) void upload(file);
        }}
        onClick={() => !busy && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !busy) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={cn(
          'group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/10 px-6 py-10 text-center transition hover:bg-muted/20',
          busy && 'cursor-not-allowed opacity-70',
        )}
        aria-label="Drop a CSV file here or click to browse"
      >
        {busy ? (
          <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
        ) : (
          <UploadCloud className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
        )}
        <p className="text-sm font-medium">
          {busy
            ? `Uploading ${filename ?? '…'}`
            : 'Drop a CSV file here or click to browse'}
        </p>
        <p className="text-xs text-muted-foreground">
          Up to {(MAX_BYTES / 1024 / 1024).toFixed(0)}MB · .csv only
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
          }}
        />
      </div>

      {errorMessage ? (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      ) : null}

      <div className="rounded-md border border-border bg-muted/10 px-3 py-3 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">CSV format requirements</p>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>UTF-8 encoded; BOM is OK (Excel default)</li>
          <li>Header row required; columns can be in any order</li>
          <li>Required fields: name, email, role (admin/editor/viewer)</li>
          <li>Optional: status (active/pending/suspended; defaults to pending)</li>
          <li>
            Multi-line cells with embedded newlines aren&apos;t supported; clean those before
            uploading.
          </li>
        </ul>
      </div>

      <div className="rounded-md border border-dashed border-border bg-muted/10 px-3 py-2 text-xs text-muted-foreground">
        The next step will attempt to map columns from the uploaded header row, and you can
        adjust matches before import.
      </div>
    </div>
  );
}
