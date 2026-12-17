'use client';

import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';

export function BookingExportButton() {
  const { fetchWithAuth } = useAuth();

  async function exportCsv() {
    const response = await fetchWithAuth('/api/bookings/admin/export');
    if (!response.ok) {
      toast.error('Could not export bookings');
      return;
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'slotfen-bookings.csv';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <Button type="button" variant="outline" onClick={() => void exportCsv()}>
      <Download className="size-4" />
      Export CSV
    </Button>
  );
}
