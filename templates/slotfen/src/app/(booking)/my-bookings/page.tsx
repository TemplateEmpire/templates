import { formatBookingTime } from '@/lib/booking/format';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { listCustomerBookings } from '@/lib/booking/service';
import { REFRESH_TOKEN_COOKIE } from '@/lib/auth/cookie';
import { validateRefreshToken } from '@/lib/auth/session';

export default async function MyBookingsPage() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE);
  const session = refreshToken?.value ? await validateRefreshToken(refreshToken.value) : null;
  if (!session) {
    redirect('/login?redirect=/my-bookings');
  }
  const bookings = await listCustomerBookings({ userId: session.userId });

  return (
    <main className="min-h-screen bg-background px-6 py-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">Customer view</p>
            <h1 className="mt-2 font-display text-4xl font-semibold">My bookings</h1>
          </div>
          <Button asChild>
            <Link href="/book">Book another slot</Link>
          </Button>
        </div>
        <div className="space-y-3">
          {bookings.length === 0 && (
            <div className="rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground">
              No bookings yet.
            </div>
          )}
          {bookings.map((booking) => (
            <Link
              key={booking.id}
              href={booking.managementToken
                ? `/book/${booking.id}?token=${encodeURIComponent(booking.managementToken)}`
                : `/book/${booking.id}`}
              className="grid gap-3 rounded-lg border border-border bg-card p-5 transition-colors hover:bg-muted md:grid-cols-[1fr_auto]"
            >
              <span>
                <span className="block font-semibold">{booking.service?.name}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{formatBookingTime(booking.startsAt, booking.timezone)}</span>
                <span className="mt-1 block text-xs capitalize text-muted-foreground">
                  Payment: {booking.paymentStatus.replace('_', ' ')}
                  {booking.amountDueCents > 0 ? ` - ${booking.formattedAmountDue}` : ''}
                </span>
              </span>
              <span className="rounded-full border border-border px-3 py-1 text-sm capitalize">{booking.status}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
