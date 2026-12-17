import { CalendarClock, NotebookPen, Users } from 'lucide-react';
import { AdminBookingActions } from '@/components/booking/booking-admin-actions';
import { BookingExportButton } from '@/components/booking/booking-export-button';
import type { AvailabilityDay, BookingSlot } from '@/lib/booking/catalog';
import { formatBookingTime } from '@/lib/booking/format';
import { getBookingAnalytics, listAvailability, listBookings, listServices } from '@/lib/booking/service';

const PLANNER_DAYS = 5;

const SLOT_LABEL: Record<BookingSlot['status'], string> = {
  available: 'Open',
  held: 'Held',
  booked: 'Booked',
  blocked: 'Blocked',
};

/** The next few days that have slots, with one row per start time used on any of them. */
function buildPlanner(availability: AvailabilityDay[]) {
  const today = new Date().toISOString().slice(0, 10);
  const days = availability.filter((day) => day.date >= today).slice(0, PLANNER_DAYS);
  const times = [...new Set(days.flatMap((day) => day.slots.map((slot) => slot.localTime)))].sort();
  return { days, times };
}

export async function BookingDashboard() {
  const [analytics, bookings, services, availability] = await Promise.all([
    getBookingAnalytics(),
    listBookings(),
    listServices(),
    listAvailability(),
  ]);
  const planner = buildPlanner(availability);
  const priorityBookings = bookings.slice(0, 5);
  const serviceHighlights = services.slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="rounded-lg border border-border bg-card p-5">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Bookings</p>
          <h1 className="mt-2 font-display text-4xl font-semibold">Availability board</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            What is booked, what is still open and which reminders are due to go out.
          </p>
        </div>
        <BookingExportButton />
      </div>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(22rem,0.8fr)]">
        <div className="min-w-0 rounded-lg border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Next few days</p>
              <h2 className="font-display text-2xl font-semibold">Slot planner</h2>
            </div>
            <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
              {planner.days[0]?.timezone ?? 'No slots yet'}
            </span>
          </div>
          {planner.days.length > 0 ? (
            <div className="relative mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label="Slot planner">
              <table className="w-full min-w-[34rem] table-fixed border-separate border-spacing-2 text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="w-14"><span className="sr-only">Time</span></th>
                    {planner.days.map((day) => (
                      <th key={day.date} scope="col" className="rounded-md bg-muted px-2 py-2 text-center font-semibold">
                        {day.weekday}
                        <span className="block text-xs font-normal text-muted-foreground">{day.label}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {planner.times.map((time) => (
                    <tr key={time}>
                      <th scope="row" className="text-left text-xs font-semibold text-muted-foreground">{time}</th>
                      {planner.days.map((day) => {
                        const slot = day.slots.find((candidate) => candidate.localTime === time);
                        if (!slot) {
                          return <td key={day.date} className="rounded-md bg-muted/30"><span className="sr-only">No slot</span></td>;
                        }
                        const status = day.blocked ? 'blocked' : slot.status;
                        return (
                          <td key={day.date} className="rounded-md border border-border bg-background p-3 align-top">
                            <span className="text-xs font-semibold text-muted-foreground">{SLOT_LABEL[status]}</span>
                            <div className={`mt-2 h-2 rounded-full ${status === 'booked' ? 'bg-primary' : status === 'held' ? 'bg-primary/50' : 'bg-muted'}`} />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">No slots yet. Add some on the Availability page.</p>
          )}
        </div>

        <aside className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          {[
            ['Confirmed', analytics.confirmed],
            ['Capacity used', `${analytics.capacityUsed}%`],
            ['Reminders queued', analytics.remindersQueued],
            ['Cancel rate', `${analytics.cancellationRate}%`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-border bg-card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
              <p className="mt-2 font-display text-4xl font-semibold">{value}</p>
            </div>
          ))}
        </aside>
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-lg border border-border bg-card">
          <div className="flex items-center gap-2 border-b border-border p-5">
            <CalendarClock className="size-5 text-primary" />
            <h2 className="font-display text-2xl font-semibold">Upcoming bookings</h2>
          </div>
          <div className="divide-y divide-border">
            {priorityBookings.map((booking) => (
              <div key={booking.id} className="grid gap-3 p-5 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <p className="font-semibold">{booking.customerName}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{booking.service?.name} - {formatBookingTime(booking.startsAt, booking.timezone)}</p>
                  <p className="mt-1 text-xs capitalize text-muted-foreground">
                    Payment: {booking.paymentStatus.replace('_', ' ')}
                    {booking.amountDueCents > 0 ? ` - ${booking.formattedAmountDue}` : ''}
                  </p>
                </div>
                <span className="rounded-full border border-border px-3 py-1 text-sm capitalize">{booking.status}</span>
                <div className="md:col-span-2">
                  <AdminBookingActions bookingId={booking.id} status={booking.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <Users className="size-5 text-primary" />
              <h2 className="font-display text-2xl font-semibold">Services</h2>
            </div>
            <div className="mt-4 space-y-3">
              {serviceHighlights.map((service) => (
                <div key={service.id} className="rounded-md bg-muted p-3 text-sm">
                  <p className="font-semibold">{service.name}</p>
                  <p className="mt-1 text-muted-foreground">{service.durationMinutes} min - {service.formattedPrice}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <NotebookPen className="size-5 text-primary" />
              <h2 className="font-display text-2xl font-semibold">Admin notes</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Notes you add to a booking are only for your team. They never appear in customer emails.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
