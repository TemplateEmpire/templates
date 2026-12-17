'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

type SlotOption = {
  id: string;
  label: string;
};

export function BookingManagementActions({
  bookingId,
  canManage,
  slots,
  token,
}: {
  bookingId: string;
  canManage: boolean;
  slots: SlotOption[];
  token?: string;
}) {
  const [reason, setReason] = useState('');
  const [slotId, setSlotId] = useState(slots[0]?.id ?? '');
  const [busy, setBusy] = useState<'cancel' | 'reschedule' | null>(null);

  if (!canManage) {
    return (
      <div className="mt-6 rounded-lg border border-border bg-muted p-4 text-sm text-muted-foreground">
        Use the signed management link from your confirmation email to cancel or reschedule this booking.
      </div>
    );
  }

  async function post(path: string, body: Record<string, unknown>) {
    const response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, token }),
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => null) as { error?: { message?: string } } | null;
      throw new Error(payload?.error?.message ?? 'Booking update failed');
    }
  }

  async function cancelBooking() {
    setBusy('cancel');
    try {
      await post(`/api/bookings/public/${bookingId}/cancel`, { reason });
      toast.success('Booking cancelled');
      window.location.reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not cancel booking');
    } finally {
      setBusy(null);
    }
  }

  async function rescheduleBooking() {
    if (!slotId) return;
    setBusy('reschedule');
    try {
      await post(`/api/bookings/public/${bookingId}/reschedule`, { slotId });
      toast.success('Booking rescheduled');
      window.location.reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not reschedule booking');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mt-6 grid gap-4 rounded-lg border border-border bg-muted/50 p-4 md:grid-cols-2">
      <div className="space-y-3">
        <p className="font-semibold">Cancel booking</p>
        <textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          className="min-h-24 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
          maxLength={500}
          placeholder="Optional cancellation reason"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => void cancelBooking()}
          disabled={busy !== null}
        >
          {busy === 'cancel' ? 'Cancelling...' : 'Cancel booking'}
        </Button>
      </div>
      <div className="space-y-3">
        <p className="font-semibold">Reschedule booking</p>
        <select
          value={slotId}
          onChange={(event) => setSlotId(event.target.value)}
          className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
        >
          {slots.map((slot) => (
            <option key={slot.id} value={slot.id}>
              {slot.label}
            </option>
          ))}
        </select>
        <Button
          type="button"
          onClick={() => void rescheduleBooking()}
          disabled={busy !== null || !slotId}
        >
          {busy === 'reschedule' ? 'Rescheduling...' : 'Reschedule'}
        </Button>
      </div>
    </div>
  );
}
