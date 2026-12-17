import { BookingShell } from '@/components/booking/booking-shell';
import { BookingWidget } from '@/components/booking/booking-widget';
import { listAvailability, listServices } from '@/lib/booking/service';

export default async function PublicBookingPage() {
  const [services, availability] = await Promise.all([listServices(), listAvailability()]);

  return (
    <BookingShell>
      <section className="mx-auto max-w-7xl px-6 py-10 sm:px-12">
        <div className="mb-8 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Book online</p>
          <h1 className="mt-3 font-display text-5xl font-semibold">Pick a time that suits you.</h1>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            Choose a service and a free time, then leave your details. You do not need an account.
          </p>
        </div>
        <BookingWidget services={services} availability={availability} />
      </section>
    </BookingShell>
  );
}
