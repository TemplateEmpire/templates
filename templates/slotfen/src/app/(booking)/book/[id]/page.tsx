import { formatBookingTime } from '@/lib/booking/format';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookingManagementActions } from '@/components/booking/booking-management-actions';
import { BookingShell } from '@/components/booking/booking-shell';
import { Button } from '@/components/ui/button';
import { getAvailableSlots, getPublicBooking } from '@/lib/booking/service';

export default async function BookingDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { id } = await params;
  const { token } = await searchParams;
  const booking = await getPublicBooking(id, token);
  if (!booking) notFound();
  const availableSlots = await getAvailableSlots(booking.service?.slug);
  const slotOptions = availableSlots.slice(0, 8).map((slot) => ({
    id: slot.id,
    label: `${formatBookingTime(slot.startsAt, booking.timezone)} (${booking.timezone})`,
  }));

  return (
    <BookingShell>
      <section className="mx-auto max-w-3xl px-6 py-14 sm:px-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Booking confirmation</p>
        <h1 className="mt-3 font-display text-5xl font-semibold">{booking.service?.name}</h1>
        <div className="mt-8 rounded-lg border border-border bg-card p-6">
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Customer</dt>
              <dd className="mt-1 font-semibold">{booking.customerName}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Status</dt>
              <dd className="mt-1 font-semibold capitalize">{booking.status}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Payment</dt>
              <dd className="mt-1 font-semibold capitalize">
                {booking.paymentStatus.replace('_', ' ')}
                {booking.amountDueCents > 0 ? ` · ${booking.formattedAmountDue}` : ''}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Refund</dt>
              <dd className="mt-1 font-semibold capitalize">{booking.refundStatus}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Starts at</dt>
              <dd className="mt-1 font-semibold">{formatBookingTime(booking.startsAt, booking.timezone)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Timezone</dt>
              <dd className="mt-1 font-semibold">{booking.timezone}</dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/book">Book another slot</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/my-bookings">View my bookings</Link>
            </Button>
            <Button asChild variant="outline">
              <a download href={`/api/bookings/public/${booking.id}/calendar${token ? `?token=${encodeURIComponent(token)}` : ''}`}>
                Download calendar file
              </a>
            </Button>
          </div>
          <BookingManagementActions
            bookingId={booking.id}
            canManage={Boolean(token)}
            slots={slotOptions}
            token={token}
          />
        </div>
      </section>
    </BookingShell>
  );
}
