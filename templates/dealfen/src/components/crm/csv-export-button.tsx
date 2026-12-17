'use client';

import { useState, type ReactNode } from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';

interface CsvExportButtonProps {
  /** API path that answers with a CSV file. */
  endpoint: string;
  filename: string;
  className: string;
  children: ReactNode;
}

/** Downloads a CSV through the signed-in API client, because a plain link cannot send the access token. */
export function CsvExportButton({ endpoint, filename, className, children }: CsvExportButtonProps) {
  const { fetchWithAuth } = useAuth();
  const [pending, setPending] = useState(false);

  async function handleExport() {
    setPending(true);
    try {
      const response = await fetchWithAuth(endpoint);
      if (!response.ok) throw new Error('Export failed');
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Could not export this file');
    } finally {
      setPending(false);
    }
  }

  return (
    <button type="button" onClick={handleExport} disabled={pending} className={className}>
      <Download className="size-4" />
      {children}
    </button>
  );
}
