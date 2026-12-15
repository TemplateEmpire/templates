'use client';

/**
 * Export dropdown button — Phase 4 B4 (introduced) / B5 (generalised).
 *
 * Triggers a CSV or JSON download of a filtered admin list. Originally tied
 * to /api/admin/users/export; B5 lifted the URL + filename + action label to
 * props so the same control can drive the audit-log export and any future
 * admin export.
 *
 * Uses `fetchWithAuth` (not `<a href>`) because Admin Dashboard auth is Bearer-token-
 * based and a navigation request would not carry the token. Server still
 * streams; the browser buffers into a Blob and triggers download.
 *
 * For TL-grade volumes (≤10k rows / a few MB) this is the right balance —
 * a true streaming-download surface would need an authenticated Service
 * Worker or signed-URL handoff, neither of which fit Lite.
 */
import { useCallback, useState } from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { ExportFormat } from './types';

interface ExportButtonProps {
  /**
   * Already-built URLSearchParams string from the calling consumer's filter
   * state. The export endpoint receives the same filter shape as its sibling
   * `/list` route. The button strips paging/sort params (which are list-only)
   * before appending `format=csv|json`.
   */
  queryString: string;
  fetchWithAuth: (url: string, init?: RequestInit) => Promise<Response>;
  /**
   * Endpoint base. Defaults to the user export. The button POSTs `?format=...`
   * (and the consumer's filters) onto this base.
   */
  endpoint?: string;
  /** Filename prefix — `<prefix>-<YYYY-MM-DD>.<csv|json>`. */
  filenamePrefix?: string;
  /** Aria label / dropdown title. */
  label?: string;
}

const DEFAULT_ENDPOINT = '/api/admin/users/export';
const DEFAULT_FILENAME_PREFIX = 'users-export';
const DEFAULT_LABEL = 'Export users';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ExportButton(props: ExportButtonProps) {
  const [busy, setBusy] = useState<ExportFormat | null>(null);
  const endpoint = props.endpoint ?? DEFAULT_ENDPOINT;
  const filenamePrefix = props.filenamePrefix ?? DEFAULT_FILENAME_PREFIX;
  const label = props.label ?? DEFAULT_LABEL;

  const triggerDownload = useCallback(
    async (format: ExportFormat) => {
      setBusy(format);
      try {
        const params = new URLSearchParams(props.queryString);
        params.set('format', format);
        // Strip list-only params so the audit-log filter snapshot stays clean.
        params.delete('page');
        params.delete('pageSize');
        params.delete('sort');
        params.delete('search');
        const res = await props.fetchWithAuth(`${endpoint}?${params.toString()}`);
        if (!res.ok) {
          const json = (await res.json().catch(() => null)) as
            | { error?: { message?: string } }
            | null;
          toast.error('Export failed', {
            description: json?.error?.message ?? `HTTP ${res.status}`,
          });
          return;
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filenamePrefix}-${todayIso()}.${format}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast.success(`Exported as ${format.toUpperCase()}`, {
          description: 'Download has started.',
        });
      } catch (err) {
        toast.error('Export failed', {
          description: err instanceof Error ? err.message : 'Unknown error',
        });
      } finally {
        setBusy(null);
      }
    },
    [props, endpoint, filenamePrefix],
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy !== null}
          aria-label={label}
        >
          <Download className="size-4" />
          {busy ? `Exporting ${busy.toUpperCase()}…` : 'Export'}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Export current view</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => void triggerDownload('csv')}
          disabled={busy !== null}
        >
          Download CSV
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => void triggerDownload('json')}
          disabled={busy !== null}
        >
          Download JSON
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
