import { AvailabilityAdminForms } from '@/components/booking/booking-admin-actions';
import { listAvailability, listServices } from '@/lib/booking/service';

export default async function AvailabilityPage() {
  const [availability, services] = await Promise.all([listAvailability(), listServices()]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Availability</p>
        <h1 className="mt-2 font-display text-4xl font-semibold">Weekly schedule</h1>
      </div>
      <AvailabilityAdminForms services={services} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {availability.map((day) => (
          <section key={day.date} className="rounded-lg border border-border bg-card p-5">
            <p className="font-display text-3xl font-semibold">{day.weekday}</p>
            <p className="mt-1 text-sm text-muted-foreground">{day.label} - {day.timezone}</p>
            <div className="mt-4 space-y-2">
              {day.slots.map((slot) => (
                <div key={slot.id} className="flex items-center justify-between rounded-md bg-muted p-3 text-sm">
                  <span>{slot.localTime}</span>
                  <span className="capitalize text-muted-foreground">{day.blocked ? 'blocked' : slot.status}</span>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
